#!/bin/bash

# ESP32 IoT Platform Deployment Script
set -e

# Configuration
DEPLOY_DIR="/opt/esp32-iot-platform"
SERVICE_NAME="esp32-iot-platform"
BACKUP_DIR="/opt/backups/esp32-iot-platform"
LOG_FILE="/var/log/esp32-deployment.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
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

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "Please run this script as root (use sudo)"
fi

# Check required commands
for cmd in docker docker-compose git curl; do
    if ! command -v $cmd &> /dev/null; then
        error "$cmd is not installed. Please install it first."
    fi
done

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
    mkdir -p /var/log/nginx
    mkdir -p /opt/esp32-iot-platform/docker/ssl/www
    
    # Set proper permissions
    chown -R www-data:www-data /var/log/nginx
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

# Monitoring
WATCHTOWER_NOTIFICATIONS=email
WATCHTOWER_NOTIFICATION_EMAIL_FROM=admin@your-domain.com
WATCHTOWER_NOTIFICATION_EMAIL_TO=admin@your-domain.com
EOF
        fi
        
        warning "Please edit $DEPLOY_DIR/.env with your configuration"
        read -p "Press enter to continue after editing .env file..."
    fi
    
    source "$DEPLOY_DIR/.env"
    export $(grep -v '^#' "$DEPLOY_DIR/.env" | xargs)
}

# Function to setup SSL certificates
setup_ssl() {
    log "Setting up SSL certificates..."
    
    if [ "$DOMAIN" != "localhost" ] && [ "$DOMAIN" != "127.0.0.1" ]; then
        # Run SSL setup script
        bash "$DEPLOY_DIR/docker/ssl/ssl-setup.sh" || warning "SSL setup encountered issues"
    else
        warning "Using localhost - SSL will use self-signed certificates"
    fi
}

# Function to deploy application
deploy_application() {
    log "Deploying application..."
    
    cd $DEPLOY_DIR
    
    # Stop existing services
    docker-compose down --remove-orphans 2>/dev/null || true
    
    # Build and start services
    docker-compose up -d --build || error "Failed to start services"
    
    # Wait for services to be ready
    log "Waiting for services to start..."
    sleep 30
    
    # Health check
    if curl -f http://localhost/health >/dev/null 2>&1; then
        success "Application deployed and health check passed"
    else
        error "Application deployment failed - health check failed"
    fi
}

# Function to setup monitoring
setup_monitoring() {
    log "Setting up monitoring..."
    
    # Create systemd service for monitoring
    cat > /etc/systemd/system/esp32-monitor.service << EOF
[Unit]
Description=ESP32 IoT Platform Monitor
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
ExecStart=/bin/bash -c 'cd $DEPLOY_DIR && docker-compose ps -q | xargs docker inspect --format="{{.State.Health.Status}}" | grep -v healthy && exit 1 || exit 0'
User=root

[Install]
WantedBy=multi-user.target
EOF

    # Create timer for monitoring
    cat > /etc/systemd/system/esp32-monitor.timer << EOF
[Unit]
Description=ESP32 IoT Platform Monitor Timer
Requires=esp32-monitor.service

[Timer]
OnCalendar=*:0/5
Persistent=true

[Install]
WantedBy=timers.target
EOF

    systemctl daemon-reload
    systemctl enable esp32-monitor.timer
    systemctl start esp32-monitor.timer
    
    success "Monitoring setup completed"
}

# Function to setup log rotation
setup_log_rotation() {
    log "Setting up log rotation..."
    
    cat > /etc/logrotate.d/esp32-iot-platform << EOF
/var/log/nginx/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        docker exec esp32-iot-platform nginx -s reload 2>/dev/null || true
    endscript
}

$LOG_FILE {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 root root
}
EOF

    success "Log rotation setup completed"
}

# Function to display status
show_status() {
    log "Deployment Status:"
    echo "===================="
    
    cd $DEPLOY_DIR
    docker-compose ps
    
    echo ""
    echo "Services accessible at:"
    echo "HTTP:  http://$DOMAIN"
    echo "HTTPS: https://$DOMAIN"
    echo ""
    echo "Logs: docker-compose logs -f"
    echo "Status: docker-compose ps"
    echo "Stop: docker-compose down"
    echo "Restart: docker-compose restart"
}

# Main deployment process
main() {
    log "Starting ESP32 IoT Platform deployment..."
    
    create_backup
    setup_directories
    update_code
    setup_environment
    setup_ssl
    deploy_application
    setup_monitoring
    setup_log_rotation
    show_status
    
    success "Deployment completed successfully!"
    log "Check the application at: https://$DOMAIN"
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
        cd $DEPLOY_DIR && docker-compose logs -f
        ;;
    "restart")
        cd $DEPLOY_DIR && docker-compose restart
        ;;
    "stop")
        cd $DEPLOY_DIR && docker-compose down
        ;;
    "start")
        cd $DEPLOY_DIR && docker-compose up -d
        ;;
    "update")
        create_backup
        update_code
        cd $DEPLOY_DIR && docker-compose up -d --build
        ;;
    *)
        echo "Usage: $0 {deploy|backup|status|logs|restart|stop|start|update}"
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
        exit 1
        ;;
esac