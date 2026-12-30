#!/bin/bash

# ESP32 IoT Platform Health Check Script
# This script performs comprehensive health checks and can be used for monitoring

set -e

# Configuration
DOMAIN=${DOMAIN:-localhost}
APP_DIR="/opt/esp32-iot-platform"
LOG_FILE="/var/log/esp32-health-check.log"
EMAIL_TO=${ERROR_EMAIL_TO:-"admin@localhost"}

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a $LOG_FILE
}

success() {
    echo -e "${GREEN}[OK] $1${NC}" | tee -a $LOG_FILE
}

error() {
    echo -e "${RED}[ERROR] $1${NC}" | tee -a $LOG_FILE
    HEALTH_STATUS="CRITICAL"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}" | tee -a $LOG_FILE
    if [ "$HEALTH_STATUS" != "CRITICAL" ]; then
        HEALTH_STATUS="WARNING"
    fi
}

# Global health status
HEALTH_STATUS="OK"

# Function to check HTTP endpoint
check_http() {
    local url=$1
    local expected_code=${2:-200}
    local timeout=${3:-10}
    
    if curl -f -s -m $timeout "$url" > /dev/null; then
        success "HTTP check: $url"
        return 0
    else
        error "HTTP check failed: $url"
        return 1
    fi
}

# Function to check HTTPS endpoint
check_https() {
    local url=$1
    local timeout=${2:-10}
    
    if curl -f -s -m $timeout "$url" > /dev/null; then
        success "HTTPS check: $url"
        return 0
    else
        error "HTTPS check failed: $url"
        return 1
    fi
}

# Function to check SSL certificate
check_ssl_cert() {
    local domain=$1
    local days_warning=${2:-30}
    
    if [ "$domain" = "localhost" ] || [ "$domain" = "127.0.0.1" ]; then
        warning "Skipping SSL check for localhost"
        return 0
    fi
    
    local cert_file="/opt/esp32-iot-platform/docker/ssl/live/$domain/fullchain.pem"
    
    if [ ! -f "$cert_file" ]; then
        error "SSL certificate not found: $cert_file"
        return 1
    fi
    
    # Check certificate expiry
    if openssl x509 -checkend $((days_warning * 24 * 3600)) -noout -in "$cert_file" >/dev/null 2>&1; then
        success "SSL certificate valid for more than $days_warning days"
    else
        warning "SSL certificate expires within $days_warning days"
    fi
    
    # Get certificate details
    local expiry_date=$(openssl x509 -enddate -noout -in "$cert_file" | cut -d= -f2)
    log "SSL certificate expires: $expiry_date"
    
    return 0
}

# Function to check Docker containers
check_docker_containers() {
    if ! command -v docker &> /dev/null; then
        error "Docker not installed"
        return 1
    fi
    
    cd $APP_DIR
    
    # Check if containers are running
    local containers=$(docker-compose ps -q)
    if [ -z "$containers" ]; then
        error "No Docker containers running"
        return 1
    fi
    
    # Check container health
    for container in $containers; do
        local name=$(docker inspect --format='{{.Name}}' $container | sed 's/\///')
        local status=$(docker inspect --format='{{.State.Status}}' $container)
        
        if [ "$status" = "running" ]; then
            success "Container $name is running"
        else
            error "Container $name is $status"
        fi
        
        # Check container health if health check is configured
        local health=$(docker inspect --format='{{.State.Health.Status}}' $container 2>/dev/null || echo "none")
        if [ "$health" != "none" ]; then
            if [ "$health" = "healthy" ]; then
                success "Container $name is healthy"
            else
                error "Container $name health: $health"
            fi
        fi
    done
    
    return 0
}

# Function to check system resources
check_system_resources() {
    # Check disk space
    local disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ $disk_usage -gt 90 ]; then
        error "Disk usage critical: ${disk_usage}%"
    elif [ $disk_usage -gt 80 ]; then
        warning "Disk usage high: ${disk_usage}%"
    else
        success "Disk usage OK: ${disk_usage}%"
    fi
    
    # Check memory usage
    local mem_usage=$(free | awk '/Mem:/ {printf "%.0f", $3/$2 * 100}')
    if [ $mem_usage -gt 90 ]; then
        error "Memory usage critical: ${mem_usage}%"
    elif [ $mem_usage -gt 80 ]; then
        warning "Memory usage high: ${mem_usage}%"
    else
        success "Memory usage OK: ${mem_usage}%"
    fi
    
    # Check load average
    local load_avg=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | sed 's/,//')
    local cpu_cores=$(nproc)
    local load_percent=$(echo "scale=0; $load_avg * 100 / $cpu_cores" | bc 2>/dev/null || echo "0")
    
    if [ $load_percent -gt 90 ]; then
        error "Load average critical: $load_avg (${load_percent}%)"
    elif [ $load_percent -gt 70 ]; then
        warning "Load average high: $load_avg (${load_percent}%)"
    else
        success "Load average OK: $load_avg (${load_percent}%)"
    fi
}

# Function to check log files for errors
check_logs() {
    local error_count=0
    
    # Check nginx error logs
    if [ -f "/opt/esp32-iot-platform/logs/error.log" ]; then
        local recent_errors=$(tail -n 100 /opt/esp32-iot-platform/logs/error.log | grep -c "$(date '+%Y/%m/%d')" || echo "0")
        if [ $recent_errors -gt 10 ]; then
            warning "High number of nginx errors today: $recent_errors"
        else
            success "Nginx error count acceptable: $recent_errors"
        fi
    fi
    
    # Check system logs for critical errors
    local system_errors=$(journalctl --since="1 hour ago" --priority=err --quiet --no-pager | wc -l)
    if [ $system_errors -gt 5 ]; then
        warning "System errors in last hour: $system_errors"
    else
        success "System error count acceptable: $system_errors"
    fi
}

# Function to check network connectivity
check_network() {
    # Check DNS resolution
    if nslookup google.com > /dev/null 2>&1; then
        success "DNS resolution working"
    else
        error "DNS resolution failed"
    fi
    
    # Check internet connectivity
    if ping -c 1 8.8.8.8 > /dev/null 2>&1; then
        success "Internet connectivity working"
    else
        error "Internet connectivity failed"
    fi
    
    # Check if required ports are open
    for port in 80 443; do
        if netstat -tuln | grep -q ":$port "; then
            success "Port $port is listening"
        else
            error "Port $port is not listening"
        fi
    done
}

# Function to send notification
send_notification() {
    local status=$1
    local message=$2
    
    # Email notification (if configured)
    if [ "$EMAIL_TO" != "admin@localhost" ] && command -v mail &> /dev/null; then
        echo "$message" | mail -s "ESP32 IoT Platform Health Check: $status" $EMAIL_TO
    fi
    
    # Slack notification (if configured)
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        local color="good"
        case $status in
            "CRITICAL") color="danger" ;;
            "WARNING") color="warning" ;;
        esac
        
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"ESP32 IoT Platform Health Check: $status\", \"attachments\":[{\"color\":\"$color\", \"text\":\"$message\"}]}" \
            $SLACK_WEBHOOK_URL >/dev/null 2>&1 || true
    fi
}

# Main health check function
main() {
    log "Starting comprehensive health check..."
    
    # Application health checks
    check_http "http://localhost/health"
    
    if [ "$DOMAIN" != "localhost" ]; then
        check_https "https://$DOMAIN/health"
        check_ssl_cert "$DOMAIN"
    fi
    
    # Infrastructure health checks
    check_docker_containers
    check_system_resources
    check_logs
    check_network
    
    # Generate summary
    local summary="Health Check Summary:\n"
    summary+="Domain: $DOMAIN\n"
    summary+="Timestamp: $(date)\n"
    summary+="Status: $HEALTH_STATUS\n"
    summary+="Details: See $LOG_FILE\n"
    
    case $HEALTH_STATUS in
        "OK")
            success "All health checks passed"
            ;;
        "WARNING")
            warning "Some health checks failed with warnings"
            send_notification "WARNING" "$summary"
            ;;
        "CRITICAL")
            error "Critical health check failures detected"
            send_notification "CRITICAL" "$summary"
            exit 1
            ;;
    esac
    
    log "Health check completed with status: $HEALTH_STATUS"
}

# Script options
case "${1:-check}" in
    "check"|"")
        main
        ;;
    "status")
        echo "Current Status: $HEALTH_STATUS"
        tail -n 20 $LOG_FILE
        ;;
    "logs")
        tail -f $LOG_FILE
        ;;
    "test-notification")
        send_notification "TEST" "This is a test notification from ESP32 IoT Platform health checker."
        success "Test notification sent"
        ;;
    *)
        echo "Usage: $0 {check|status|logs|test-notification}"
        echo ""
        echo "Commands:"
        echo "  check             - Run full health check (default)"
        echo "  status            - Show current status"
        echo "  logs              - Show health check logs"
        echo "  test-notification - Send test notification"
        exit 1
        ;;
esac