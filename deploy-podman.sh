#!/bin/bash

# ESP32 IoT Platform Podman Deployment Script
set -e

# Configuration
DEPLOY_DIR="${HOME}/esp32-iot-platform"
SERVICE_NAME="esp32-iot-platform"
BACKUP_DIR="${HOME}/backups/esp32-iot-platform"
LOG_FILE="${HOME}/esp32-deployment.log"
QUADLET_DIR="${HOME}/.config/containers/systemd"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a $LOG_FILE
}

error() {
    echo -e "${RED}[ERROR] $1${NC}" | tee -a $LOG_FILE
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}" | tee -a $LOG_FILE
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}" | tee -a $LOG_FILE
}

# Check if running as regular user (not root)
if [ "$EUID" -eq 0 ]; then
    error "Please run this script as a regular user (not root). Podman runs rootless for security."
fi

# Check required commands
for cmd in podman podman-compose git curl; do
    if ! command -v $cmd &> /dev/null; then
        error "$cmd is not installed. Please install it first using: sudo ./scripts/podman-setup.sh"
    fi
done

# Check if podman is configured for rootless
if ! podman info --format json | jq -r '.host.security.rootless' | grep -q true; then
    warning "Podman may not be configured for rootless operation. Consider running: podman system migrate"
fi

# Function to create backup
create_backup() {
    log "Creating backup..."
    
    mkdir -p $BACKUP_DIR
    BACKUP_FILE="$BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S).tar.gz"
    
    if [ -d "$DEPLOY_DIR" ]; then
        tar -czf $BACKUP_FILE -C $DEPLOY_DIR . 2>/dev/null || warning "Backup creation failed"
        success "Backup created: $BACKUP_FILE"
    else
        warning "No existing deployment to backup"
    fi
}

# Function to setup directories
setup_directories() {
    log "Setting up directories..."
    
    mkdir -p $DEPLOY_DIR
    mkdir -p $BACKUP_DIR
    mkdir -p $QUADLET_DIR
    mkdir -p $HOME/esp32-iot-platform/logs
    mkdir -p $HOME/esp32-iot-platform/podman/ssl/www
    
    # Set proper permissions for rootless operation
    chmod -R 755 $DEPLOY_DIR
}

# Function to download/update code
update_code() {
    log "Updating application code..."
    
    if [ -d "$DEPLOY_DIR/.git" ]; then
        cd $DEPLOY_DIR
        git pull origin main || error "Failed to pull latest code"
    else
        log "Cloning repository for first time deployment..."
        read -p "Enter your GitHub repository URL: " REPO_URL
        git clone $REPO_URL $DEPLOY_DIR || error "Failed to clone repository"
        cd $DEPLOY_DIR
    fi
    
    success "Code updated successfully"
}

# Function to setup environment
setup_environment() {
    log "Setting up environment variables..."
    
    if [ ! -f "$DEPLOY_DIR/.env" ]; then
        if [ -f "$DEPLOY_DIR/.env.example" ]; then
            cp "$DEPLOY_DIR/.env.example" "$DEPLOY_DIR/.env"
        else
            cat > "$DEPLOY_DIR/.env" << EOF
# Production Environment Configuration
NODE_ENV=production
DOMAIN=your-domain.com
EMAIL=admin@your-domain.com

# SSL Configuration
SSL_EMAIL=admin@your-domain.com

# Podman Configuration
UID=$(id -u)
GID=$(id -g)
XDG_RUNTIME_DIR=${XDG_RUNTIME_DIR}

# Auto-update Configuration
AUTO_UPDATE_SCHEDULE=0 2 * * *
AUTO_UPDATE_EMAIL=admin@your-domain.com
EOF
        fi
        
        warning "Please edit $DEPLOY_DIR/.env with your configuration"
        read -p "Press enter to continue after editing .env file..."
    fi
    
    source "$DEPLOY_DIR/.env"
    export $(grep -v '^#' "$DEPLOY_DIR/.env" | xargs)
}

# Function to setup systemd quadlet files
setup_quadlet() {
    log "Setting up systemd quadlet files..."
    
    # Copy quadlet files
    cp "$DEPLOY_DIR/quadlet/"*.container "$QUADLET_DIR/"
    cp "$DEPLOY_DIR/quadlet/"*.network "$QUADLET_DIR/"
    
    # Replace template variables in quadlet files
    if [ -n "$DOMAIN" ] && [ "$DOMAIN" != "localhost" ]; then
        sed -i "s/%i/$DOMAIN/g" "$QUADLET_DIR/"*.container
        sed -i "s/%i/$DOMAIN/g" "$QUADLET_DIR/"*.network
    fi
    
    # Reload systemd to recognize new quadlet files
    systemctl --user daemon-reload
    
    success "Quadlet files setup completed"
}

# Function to setup SSL certificates
setup_ssl() {
    log "Setting up SSL certificates..."
    
    if [ "$DOMAIN" != "localhost" ] && [ "$DOMAIN" != "127.0.0.1" ]; then
        # Run SSL setup script
        bash "$DEPLOY_DIR/podman/ssl/ssl-setup.sh" || warning "SSL setup encountered issues"
    else
        warning "Using localhost - SSL will use self-signed certificates"
    fi
}

# Function to build and deploy application
deploy_application() {
    log "Building and deploying application..."
    
    cd $DEPLOY_DIR
    
    # Stop existing services
    systemctl --user stop esp32-iot-platform.service 2>/dev/null || true
    systemctl --user stop esp32-certbot.service 2>/dev/null || true
    
    # Clean up old containers
    podman container prune -f || true
    
    # Build new image
    podman build -f Containerfile -t localhost/esp32-iot-platform:latest . || error "Failed to build container image"
    
    # Start network first
    systemctl --user enable --now esp32-network.service || error "Failed to start network"
    
    # Start services
    systemctl --user enable --now esp32-certbot.service || error "Failed to start certbot service"
    systemctl --user enable --now esp32-iot-platform.service || error "Failed to start main service"
    
    # Wait for services to be ready
    log "Waiting for services to start..."
    sleep 30
    
    # Health check
    if curl -f http://localhost:8080/health >/dev/null 2>&1; then
        success "Application deployed and health check passed"
    else
        error "Application deployment failed - health check failed"
    fi
}

# Function to setup monitoring and auto-updates
setup_monitoring() {
    log "Setting up monitoring and auto-updates..."
    
    # Create systemd timer for auto-updates
    mkdir -p "$HOME/.config/systemd/user"
    
    cat > "$HOME/.config/systemd/user/esp32-auto-update.service" << EOF
[Unit]
Description=ESP32 IoT Platform Auto Update
After=network.target

[Service]
Type=oneshot
ExecStart=/usr/bin/podman auto-update --dry-run
ExecStartPost=/usr/bin/systemctl --user restart esp32-iot-platform.service
User=%i
Environment=XDG_RUNTIME_DIR=%h/.runtime

[Install]
WantedBy=multi-user.target
EOF

    cat > "$HOME/.config/systemd/user/esp32-auto-update.timer" << EOF
[Unit]
Description=ESP32 IoT Platform Auto Update Timer
Requires=esp32-auto-update.service

[Timer]
OnCalendar=daily
RandomizedDelaySec=1h
Persistent=true

[Install]
WantedBy=timers.target
EOF

    # Create health monitoring service
    cat > "$HOME/.config/systemd/user/esp32-health-monitor.service" << EOF
[Unit]
Description=ESP32 IoT Platform Health Monitor
After=esp32-iot-platform.service

[Service]
Type=oneshot
ExecStart=/bin/bash -c 'curl -f http://localhost:8080/health || exit 1'
User=%i

[Install]
WantedBy=multi-user.target
EOF

    cat > "$HOME/.config/systemd/user/esp32-health-monitor.timer" << EOF
[Unit]
Description=ESP32 IoT Platform Health Monitor Timer
Requires=esp32-health-monitor.service

[Timer]
OnCalendar=*:0/5
Persistent=true

[Install]
WantedBy=timers.target
EOF

    systemctl --user daemon-reload
    systemctl --user enable --now esp32-auto-update.timer
    systemctl --user enable --now esp32-health-monitor.timer
    
    success "Monitoring and auto-updates setup completed"
}

# Function to setup log management
setup_log_management() {
    log "Setting up log management..."
    
    # Create log rotation configuration
    mkdir -p "$HOME/.config/logrotate"
    
    cat > "$HOME/.config/logrotate/esp32-iot-platform" << EOF
$HOME/esp32-iot-platform/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 644 $(id -u) $(id -g)
    postrotate
        podman exec esp32-iot-platform nginx -s reload 2>/dev/null || true
    endscript
}

$LOG_FILE {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 $(id -u) $(id -g)
}
EOF

    # Create systemd service for log rotation
    cat > "$HOME/.config/systemd/user/esp32-logrotate.service" << EOF
[Unit]
Description=ESP32 IoT Platform Log Rotation

[Service]
Type=oneshot
ExecStart=/usr/sbin/logrotate -s $HOME/.config/logrotate/status $HOME/.config/logrotate/esp32-iot-platform
User=%i

[Install]
WantedBy=multi-user.target
EOF

    cat > "$HOME/.config/systemd/user/esp32-logrotate.timer" << EOF
[Unit]
Description=ESP32 IoT Platform Log Rotation Timer
Requires=esp32-logrotate.service

[Timer]
OnCalendar=daily
Persistent=true

[Install]
WantedBy=timers.target
EOF

    systemctl --user daemon-reload
    systemctl --user enable --now esp32-logrotate.timer
    
    success "Log management setup completed"
}

# Function to display status
show_status() {
    log "Deployment Status:"
    echo "===================="
    
    echo "Systemd Services:"
    systemctl --user status esp32-iot-platform.service esp32-certbot.service --no-pager -l
    
    echo ""
    echo "Podman Containers:"
    podman ps --filter name=esp32
    
    echo ""
    echo "Services accessible at:"
    echo "HTTP:  http://$DOMAIN:8080"
    echo "HTTPS: https://$DOMAIN:8443"
    echo ""
    echo "Management commands:"
    echo "  Logs:    journalctl --user -f -u esp32-iot-platform.service"
    echo "  Status:  systemctl --user status esp32-iot-platform.service"
    echo "  Stop:    systemctl --user stop esp32-iot-platform.service"
    echo "  Start:   systemctl --user start esp32-iot-platform.service"
    echo "  Restart: systemctl --user restart esp32-iot-platform.service"
}

# Main deployment process
main() {
    log "Starting ESP32 IoT Platform Podman deployment..."
    
    create_backup
    setup_directories
    update_code
    setup_environment
    setup_quadlet
    setup_ssl
    deploy_application
    setup_monitoring
    setup_log_management
    show_status
    
    success "Podman deployment completed successfully!"
    log "Check the application at: https://$DOMAIN:8443"
}

# Script options
case "${1:-deploy}" in
    "deploy"|"")
        main
        ;;
    "backup")
        create_backup
        ;;
    "status")
        show_status
        ;;
    "logs")
        journalctl --user -f -u esp32-iot-platform.service
        ;;
    "restart")
        systemctl --user restart esp32-iot-platform.service
        ;;
    "stop")
        systemctl --user stop esp32-iot-platform.service esp32-certbot.service
        ;;
    "start")
        systemctl --user start esp32-certbot.service esp32-iot-platform.service
        ;;
    "update")
        create_backup
        update_code
        podman build -f Containerfile -t localhost/esp32-iot-platform:latest .
        systemctl --user restart esp32-iot-platform.service
        ;;
    "build")
        cd $DEPLOY_DIR && podman build -f Containerfile -t localhost/esp32-iot-platform:latest .
        ;;
    *)
        echo "Usage: $0 {deploy|backup|status|logs|restart|stop|start|update|build}"
        echo ""
        echo "Commands:"
        echo "  deploy  - Full deployment (default)"
        echo "  backup  - Create backup only"
        echo "  status  - Show service status"
        echo "  logs    - Show service logs"
        echo "  restart - Restart services"
        echo "  stop    - Stop services"
        echo "  start   - Start services"
        echo "  update  - Update code and restart"
        echo "  build   - Build container image only"
        exit 1
        ;;
esac