#!/bin/bash

# ESP32 IoT Platform Server Setup Script
# Run this script on a fresh Ubuntu 20.04+ server

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${BLUE}[$(date +'%H:%M:%S')] $1${NC}"
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    error "Please run this script as a regular user (not root). It will use sudo when needed."
fi

# Check Ubuntu version
if ! lsb_release -a 2>/dev/null | grep -q "Ubuntu"; then
    warning "This script is designed for Ubuntu. It may work on other Debian-based systems."
fi

log "Starting ESP32 IoT Platform server setup..."

# Update system
log "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install essential packages
log "Installing essential packages..."
sudo apt install -y \
    curl \
    wget \
    git \
    unzip \
    htop \
    ufw \
    fail2ban \
    logrotate \
    cron \
    nginx-utils \
    openssl \
    ca-certificates \
    gnupg \
    lsb-release

# Install Docker
log "Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    success "Docker installed successfully"
else
    success "Docker already installed"
fi

# Install Docker Compose
log "Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep -Po '"tag_name": "\K.*\d')
    sudo curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    success "Docker Compose installed successfully"
else
    success "Docker Compose already installed"
fi

# Configure firewall
log "Configuring firewall..."
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
success "Firewall configured"

# Configure fail2ban
log "Configuring fail2ban..."
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Create fail2ban jail for nginx
sudo tee /etc/fail2ban/jail.d/nginx.conf > /dev/null << EOF
[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3
bantime = 3600

[nginx-noscript]
enabled = true
logpath = /var/log/nginx/access.log
maxretry = 6
bantime = 3600

[nginx-badbots]
enabled = true
logpath = /var/log/nginx/access.log
maxretry = 2
bantime = 3600
EOF

sudo systemctl restart fail2ban
success "Fail2ban configured"

# Optimize system
log "Optimizing system settings..."

# Increase file limits
sudo tee -a /etc/security/limits.conf > /dev/null << EOF
* soft nofile 65536
* hard nofile 65536
EOF

# Optimize kernel parameters
sudo tee -a /etc/sysctl.conf > /dev/null << EOF
# ESP32 IoT Platform optimizations
net.core.somaxconn = 65536
net.ipv4.tcp_max_syn_backlog = 65536
net.core.netdev_max_backlog = 5000
net.ipv4.tcp_fin_timeout = 10
net.ipv4.tcp_keepalive_time = 300
net.ipv4.tcp_keepalive_intvl = 30
net.ipv4.tcp_keepalive_probes = 3
vm.swappiness = 10
fs.file-max = 2097152
EOF

sudo sysctl -p
success "System optimized"

# Create application user and directories
log "Creating application directories..."
sudo mkdir -p /opt/esp32-iot-platform
sudo mkdir -p /opt/backups/esp32-iot-platform
sudo mkdir -p /var/log/esp32-iot-platform

# Set ownership
sudo chown -R $USER:$USER /opt/esp32-iot-platform
sudo chown -R $USER:$USER /opt/backups/esp32-iot-platform

success "Directories created"

# Setup log rotation
log "Setting up log rotation..."
sudo tee /etc/logrotate.d/esp32-iot-platform > /dev/null << EOF
/var/log/esp32-iot-platform/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
}
EOF

# Setup monitoring cron job
log "Setting up monitoring..."
(crontab -l 2>/dev/null; echo "*/5 * * * * curl -f http://localhost/health > /dev/null 2>&1 || echo 'ESP32 IoT Platform health check failed' | logger") | crontab -

# Create backup cron job
(crontab -l 2>/dev/null; echo "0 2 * * 0 cd /opt/esp32-iot-platform && ./deploy.sh backup > /dev/null 2>&1") | crontab -

success "Monitoring setup complete"

# Install additional useful tools
log "Installing additional tools..."
sudo apt install -y \
    tree \
    ncdu \
    iotop \
    nethogs \
    nload \
    tcpdump \
    strace

# Setup SSH key authentication (optional)
if [ ! -f ~/.ssh/authorized_keys ]; then
    warning "SSH key authentication not configured. Consider setting it up for better security."
    echo "To setup SSH keys:"
    echo "1. Generate key: ssh-keygen -t rsa -b 4096"
    echo "2. Add public key to ~/.ssh/authorized_keys"
    echo "3. Disable password authentication in /etc/ssh/sshd_config"
fi

# Check if system reboot is needed
if [ -f /var/run/reboot-required ]; then
    warning "System reboot is required to complete the setup."
    echo "Run 'sudo reboot' after the setup is complete."
fi

# Display next steps
log "Server setup completed successfully!"
echo ""
echo "=========================================="
echo "NEXT STEPS:"
echo "=========================================="
echo ""
echo "1. Reboot the server (if required):"
echo "   sudo reboot"
echo ""
echo "2. Clone your ESP32 IoT Platform repository:"
echo "   cd /opt/esp32-iot-platform"
echo "   git clone <your-repo-url> ."
echo ""
echo "3. Configure environment:"
echo "   cp .env.example .env"
echo "   nano .env  # Edit with your domain and email"
echo ""
echo "4. Deploy the application:"
echo "   ./deploy.sh"
echo ""
echo "5. Verify deployment:"
echo "   curl -f http://localhost/health"
echo ""
echo "=========================================="
echo "SECURITY RECOMMENDATIONS:"
echo "=========================================="
echo ""
echo "1. Change SSH port from 22 to custom port"
echo "2. Setup SSH key authentication"
echo "3. Disable password authentication"
echo "4. Setup automatic security updates"
echo "5. Configure monitoring alerts"
echo ""
echo "=========================================="
echo "USEFUL COMMANDS:"
echo "=========================================="
echo ""
echo "System status:     sudo systemctl status"
echo "Docker status:     docker ps"
echo "Firewall status:   sudo ufw status"
echo "Fail2ban status:   sudo fail2ban-client status"
echo "System resources:  htop"
echo "Disk usage:        ncdu /"
echo "Network activity:  nethogs"
echo ""
success "Setup complete! Follow the next steps above."