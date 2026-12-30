#!/bin/bash

# Podman Setup Script for ESP32 IoT Platform
# Installs and configures Podman for rootless operation on Ubuntu/Debian

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "Please run this script as root (use sudo)"
fi

# Get the actual user who invoked sudo
ACTUAL_USER=${SUDO_USER:-$(whoami)}
ACTUAL_HOME=$(getent passwd $ACTUAL_USER | cut -d: -f6)

log "Setting up Podman for user: $ACTUAL_USER"

# Detect OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    VERSION=$VERSION_ID
else
    error "Cannot detect OS. This script supports Ubuntu/Debian systems."
fi

# Update system packages
log "Updating system packages..."
apt update

# Install required packages
log "Installing required packages..."
apt install -y \
    curl \
    wget \
    git \
    jq \
    gnupg2 \
    software-properties-common \
    ca-certificates \
    lsb-release \
    uidmap \
    slirp4netns \
    fuse-overlayfs \
    buildah

# Install Podman based on OS version
install_podman() {
    case $OS in
        "ubuntu")
            if [[ "$VERSION" == "20.04" ]]; then
                # Ubuntu 20.04 - use Kubic repository
                log "Installing Podman from Kubic repository for Ubuntu 20.04..."
                sh -c "echo 'deb http://download.opensuse.org/repositories/devel:/kubic:/libcontainers:/stable/xUbuntu_20.04/ /' > /etc/apt/sources.list.d/devel:kubic:libcontainers:stable.list"
                wget -nv https://download.opensuse.org/repositories/devel:kubic:libcontainers:stable/xUbuntu_20.04/Release.key -O- | apt-key add -
                apt update
                apt install -y podman
            elif [[ "$VERSION" == "22.04" ]] || [[ "$VERSION" == "24.04" ]]; then
                # Ubuntu 22.04+ - use official repository
                log "Installing Podman from official repository..."
                apt install -y podman
            else
                warning "Ubuntu version $VERSION may not be fully supported. Attempting installation..."
                apt install -y podman
            fi
            ;;
        "debian")
            if [[ "$VERSION" == "11" ]] || [[ "$VERSION" == "12" ]]; then
                log "Installing Podman for Debian $VERSION..."
                apt install -y podman
            else
                warning "Debian version $VERSION may not be fully supported. Attempting installation..."
                apt install -y podman
            fi
            ;;
        *)
            error "Unsupported OS: $OS. This script supports Ubuntu and Debian."
            ;;
    esac
}

# Install podman-compose
install_podman_compose() {
    log "Installing podman-compose..."
    
    # Install pip if not present
    apt install -y python3-pip
    
    # Install podman-compose
    pip3 install podman-compose
    
    # Create symlink for easy access
    ln -sf /usr/local/bin/podman-compose /usr/bin/podman-compose 2>/dev/null || true
}

# Configure rootless Podman for user
configure_rootless() {
    log "Configuring rootless Podman for user $ACTUAL_USER..."
    
    # Set up subuid and subgid
    USER_UID=$(id -u $ACTUAL_USER)
    USER_GID=$(id -g $ACTUAL_USER)
    
    # Check if subuid/subgid entries exist
    if ! grep -q "^$ACTUAL_USER:" /etc/subuid; then
        echo "$ACTUAL_USER:100000:65536" >> /etc/subuid
    fi
    
    if ! grep -q "^$ACTUAL_USER:" /etc/subgid; then
        echo "$ACTUAL_USER:100000:65536" >> /etc/subgid
    fi
    
    # Enable lingering for the user (allows user services to run without login)
    loginctl enable-linger $ACTUAL_USER
    
    # Create necessary directories
    sudo -u $ACTUAL_USER mkdir -p "$ACTUAL_HOME/.config/containers"
    sudo -u $ACTUAL_USER mkdir -p "$ACTUAL_HOME/.config/systemd/user"
    sudo -u $ACTUAL_USER mkdir -p "$ACTUAL_HOME/.local/share/containers"
    
    # Configure containers.conf for rootless operation
    cat > "$ACTUAL_HOME/.config/containers/containers.conf" << EOF
[containers]
default_sysctls = [
  "net.ipv4.ping_group_range=0 0",
]

[engine]
cgroup_manager = "systemd"
events_logger = "journald"
runtime = "crun"

[network]
network_backend = "netavark"
EOF

    chown $ACTUAL_USER:$(id -gn $ACTUAL_USER) "$ACTUAL_HOME/.config/containers/containers.conf"
    
    # Configure storage.conf
    cat > "$ACTUAL_HOME/.config/containers/storage.conf" << EOF
[storage]
driver = "overlay"
runroot = "$ACTUAL_HOME/.local/share/containers/storage"
graphroot = "$ACTUAL_HOME/.local/share/containers/storage"

[storage.options]
additionalimagestores = [
]

[storage.options.overlay]
mountopt = "nodev,metacopy=on"
EOF

    chown $ACTUAL_USER:$(id -gn $ACTUAL_USER) "$ACTUAL_HOME/.config/containers/storage.conf"
    
    success "Rootless Podman configured for user $ACTUAL_USER"
}

# Configure systemd for user services
configure_systemd() {
    log "Configuring systemd for user services..."
    
    # Enable user services
    systemctl daemon-reload
    
    # Create XDG_RUNTIME_DIR if it doesn't exist
    sudo -u $ACTUAL_USER mkdir -p "/run/user/$USER_UID"
    
    success "Systemd configuration completed"
}

# Configure firewall
configure_firewall() {
    log "Configuring firewall..."
    
    # Install and configure UFW if not present
    if ! command -v ufw &> /dev/null; then
        apt install -y ufw
    fi
    
    # Configure firewall rules
    ufw --force reset
    ufw default deny incoming
    ufw default allow outgoing
    
    # Allow SSH
    ufw allow ssh
    
    # Allow HTTP and HTTPS on custom ports for Podman
    ufw allow 8080/tcp comment "ESP32 IoT Platform HTTP"
    ufw allow 8443/tcp comment "ESP32 IoT Platform HTTPS"
    
    # Enable firewall
    ufw --force enable
    
    success "Firewall configured"
}

# Configure fail2ban
configure_fail2ban() {
    log "Configuring fail2ban..."
    
    apt install -y fail2ban
    
    # Create jail configuration
    cat > /etc/fail2ban/jail.d/esp32-iot-platform.conf << EOF
[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
findtime = 600

[nginx-http-auth]
enabled = true
port = 8080,8443
filter = nginx-http-auth
logpath = /home/$ACTUAL_USER/esp32-iot-platform/logs/error.log
maxretry = 5
bantime = 3600

[nginx-noscript]
enabled = true
port = 8080,8443
filter = nginx-noscript
logpath = /home/$ACTUAL_USER/esp32-iot-platform/logs/access.log
maxretry = 6
bantime = 86400
EOF

    systemctl enable fail2ban
    systemctl start fail2ban
    
    success "Fail2ban configured"
}

# System optimizations for containers
optimize_system() {
    log "Applying system optimizations..."
    
    # Increase file limits
    cat >> /etc/security/limits.conf << EOF
# ESP32 IoT Platform optimizations
$ACTUAL_USER soft nofile 65536
$ACTUAL_USER hard nofile 65536
$ACTUAL_USER soft nproc 4096
$ACTUAL_USER hard nproc 4096
EOF

    # Kernel parameters optimization
    cat > /etc/sysctl.d/99-esp32-iot-platform.conf << EOF
# ESP32 IoT Platform system optimizations

# Network optimizations
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
net.ipv4.tcp_rmem = 4096 65536 16777216
net.ipv4.tcp_wmem = 4096 65536 16777216

# Container optimizations
fs.inotify.max_user_watches = 524288
fs.inotify.max_user_instances = 512
kernel.pid_max = 4194304

# Security
kernel.dmesg_restrict = 1
kernel.kptr_restrict = 2
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1
EOF

    sysctl -p /etc/sysctl.d/99-esp32-iot-platform.conf
    
    success "System optimizations applied"
}

# Install additional monitoring tools
install_monitoring_tools() {
    log "Installing monitoring tools..."
    
    apt install -y \
        htop \
        iotop \
        netstat-nat \
        tcpdump \
        strace \
        lsof \
        tree
    
    success "Monitoring tools installed"
}

# Verify installation
verify_installation() {
    log "Verifying Podman installation..."
    
    # Test as the actual user
    sudo -u $ACTUAL_USER podman --version || error "Podman not working for user $ACTUAL_USER"
    sudo -u $ACTUAL_USER podman info --format json | jq -r '.host.security.rootless' | grep -q true || warning "Podman may not be running in rootless mode"
    
    command -v podman-compose &> /dev/null || error "podman-compose not installed properly"
    
    success "Podman installation verified"
}

# Main installation process
main() {
    log "Starting Podman setup for ESP32 IoT Platform..."
    
    install_podman
    install_podman_compose
    configure_rootless
    configure_systemd
    configure_firewall
    configure_fail2ban
    optimize_system
    install_monitoring_tools
    verify_installation
    
    success "Podman setup completed successfully!"
    
    echo ""
    echo "====================================================================================="
    echo "Podman setup complete! Next steps:"
    echo ""
    echo "1. Switch to user $ACTUAL_USER:"
    echo "   su - $ACTUAL_USER"
    echo ""
    echo "2. Test Podman:"
    echo "   podman run --rm hello-world"
    echo ""
    echo "3. Clone your ESP32 IoT Platform repository:"
    echo "   git clone <your-repo-url> ~/esp32-iot-platform"
    echo ""
    echo "4. Deploy the application:"
    echo "   cd ~/esp32-iot-platform"
    echo "   ./deploy-podman.sh"
    echo ""
    echo "5. Check service status:"
    echo "   systemctl --user status esp32-iot-platform.service"
    echo ""
    echo "Useful commands:"
    echo "  - View logs: journalctl --user -f -u esp32-iot-platform.service"
    echo "  - Restart: systemctl --user restart esp32-iot-platform.service"
    echo "  - Stop: systemctl --user stop esp32-iot-platform.service"
    echo ""
    echo "Your application will be available at:"
    echo "  - HTTP:  http://localhost:8080"
    echo "  - HTTPS: https://localhost:8443"
    echo "====================================================================================="
}

# Run main function
main