#!/bin/bash

# SSL Certificate Setup Script for Podman ESP32 IoT Platform
set -e

# Configuration
SSL_DIR="$(dirname "$0")"
DOMAIN=${DOMAIN:-localhost}
EMAIL=${EMAIL:-admin@localhost}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() {
    echo -e "${BLUE}[SSL] $1${NC}"
}

error() {
    echo -e "${RED}[SSL ERROR] $1${NC}"
    exit 1
}

success() {
    echo -e "${GREEN}[SSL SUCCESS] $1${NC}"
}

warning() {
    echo -e "${YELLOW}[SSL WARNING] $1${NC}"
}

# Create SSL directory structure
create_ssl_directories() {
    log "Creating SSL directories..."
    mkdir -p "$SSL_DIR"
    mkdir -p "$SSL_DIR/www"
    chmod 755 "$SSL_DIR"
    chmod 755 "$SSL_DIR/www"
}

# Generate self-signed certificates for localhost/development
generate_self_signed() {
    log "Generating self-signed certificates for development..."
    
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$SSL_DIR/privkey.pem" \
        -out "$SSL_DIR/fullchain.pem" \
        -subj "/C=US/ST=State/L=City/O=Organization/OU=OrgUnit/CN=$DOMAIN" \
        -extensions v3_req \
        -config <(
        echo '[req]'
        echo 'distinguished_name = req'
        echo '[v3_req]'
        echo 'keyUsage = keyEncipherment,dataEncipherment'
        echo 'extendedKeyUsage = serverAuth'
        echo "subjectAltName = DNS:$DOMAIN,DNS:localhost,IP:127.0.0.1"
        ) 2>/dev/null
    
    # Set proper permissions for rootless operation
    chmod 600 "$SSL_DIR/privkey.pem"
    chmod 644 "$SSL_DIR/fullchain.pem"
    
    success "Self-signed certificates generated"
}

# Setup Let's Encrypt certificates for production domains
setup_letsencrypt() {
    log "Setting up Let's Encrypt certificates for domain: $DOMAIN"
    
    # Check if domain is reachable
    if ! ping -c 1 "$DOMAIN" >/dev/null 2>&1; then
        warning "Domain $DOMAIN is not reachable. Using self-signed certificates."
        generate_self_signed
        return
    fi
    
    # Create webroot directory
    mkdir -p "$SSL_DIR/www"
    
    # Generate certificates using podman
    if ! podman run --rm \
        -v "$SSL_DIR:/etc/letsencrypt:Z" \
        -v "$SSL_DIR/www:/var/www/certbot:Z" \
        docker.io/certbot/certbot:latest \
        certonly --webroot \
        --webroot-path=/var/www/certbot \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        -d "$DOMAIN" \
        --non-interactive; then
        
        warning "Let's Encrypt certificate generation failed. Using self-signed certificates."
        generate_self_signed
        return
    fi
    
    # Copy certificates to expected location
    if [ -f "$SSL_DIR/live/$DOMAIN/fullchain.pem" ] && [ -f "$SSL_DIR/live/$DOMAIN/privkey.pem" ]; then
        cp "$SSL_DIR/live/$DOMAIN/fullchain.pem" "$SSL_DIR/fullchain.pem"
        cp "$SSL_DIR/live/$DOMAIN/privkey.pem" "$SSL_DIR/privkey.pem"
        
        # Set proper permissions
        chmod 600 "$SSL_DIR/privkey.pem"
        chmod 644 "$SSL_DIR/fullchain.pem"
        
        success "Let's Encrypt certificates installed"
    else
        warning "Let's Encrypt certificates not found. Using self-signed certificates."
        generate_self_signed
    fi
}

# Setup certificate renewal
setup_renewal() {
    log "Setting up certificate renewal..."
    
    # Only setup renewal for real domains
    if [ "$DOMAIN" = "localhost" ] || [ "$DOMAIN" = "127.0.0.1" ]; then
        log "Skipping renewal setup for localhost"
        return
    fi
    
    # Create renewal script
    cat > "$SSL_DIR/renew-certs.sh" << EOF
#!/bin/bash
# Certificate renewal script for Podman

SSL_DIR="$SSL_DIR"
DOMAIN="$DOMAIN"

# Renew certificates
podman run --rm \\
    -v "\$SSL_DIR:/etc/letsencrypt:Z" \\
    -v "\$SSL_DIR/www:/var/www/certbot:Z" \\
    docker.io/certbot/certbot:latest \\
    renew --webroot --webroot-path=/var/www/certbot

# Copy renewed certificates if successful
if [ \$? -eq 0 ]; then
    if [ -f "\$SSL_DIR/live/\$DOMAIN/fullchain.pem" ] && [ -f "\$SSL_DIR/live/\$DOMAIN/privkey.pem" ]; then
        cp "\$SSL_DIR/live/\$DOMAIN/fullchain.pem" "\$SSL_DIR/fullchain.pem"
        cp "\$SSL_DIR/live/\$DOMAIN/privkey.pem" "\$SSL_DIR/privkey.pem"
        
        # Reload nginx if container is running
        podman exec esp32-iot-platform nginx -s reload 2>/dev/null || true
        
        echo "Certificates renewed successfully"
    fi
fi
EOF
    
    chmod +x "$SSL_DIR/renew-certs.sh"
    
    # Create systemd service for renewal
    mkdir -p "$HOME/.config/systemd/user"
    
    cat > "$HOME/.config/systemd/user/ssl-cert-renewal.service" << EOF
[Unit]
Description=SSL Certificate Renewal for ESP32 IoT Platform
After=network.target

[Service]
Type=oneshot
ExecStart=$SSL_DIR/renew-certs.sh
User=%i

[Install]
WantedBy=multi-user.target
EOF

    cat > "$HOME/.config/systemd/user/ssl-cert-renewal.timer" << EOF
[Unit]
Description=SSL Certificate Renewal Timer
Requires=ssl-cert-renewal.service

[Timer]
OnCalendar=daily
RandomizedDelaySec=1h
Persistent=true

[Install]
WantedBy=timers.target
EOF

    # Reload systemd and enable timer
    systemctl --user daemon-reload
    systemctl --user enable ssl-cert-renewal.timer
    systemctl --user start ssl-cert-renewal.timer
    
    success "Certificate renewal setup completed"
}

# Verify SSL setup
verify_ssl() {
    log "Verifying SSL setup..."
    
    if [ ! -f "$SSL_DIR/fullchain.pem" ] || [ ! -f "$SSL_DIR/privkey.pem" ]; then
        error "SSL certificates not found!"
    fi
    
    # Check certificate validity
    if ! openssl x509 -in "$SSL_DIR/fullchain.pem" -text -noout >/dev/null 2>&1; then
        error "SSL certificate is invalid!"
    fi
    
    # Check private key
    if ! openssl rsa -in "$SSL_DIR/privkey.pem" -check >/dev/null 2>&1; then
        error "SSL private key is invalid!"
    fi
    
    # Get certificate expiry date
    EXPIRY=$(openssl x509 -in "$SSL_DIR/fullchain.pem" -noout -dates | grep notAfter | cut -d= -f2)
    
    success "SSL certificates are valid. Expires: $EXPIRY"
}

# Main SSL setup process
main() {
    log "Starting SSL setup for domain: $DOMAIN"
    
    create_ssl_directories
    
    if [ "$DOMAIN" = "localhost" ] || [ "$DOMAIN" = "127.0.0.1" ]; then
        generate_self_signed
    else
        setup_letsencrypt
        setup_renewal
    fi
    
    verify_ssl
    
    success "SSL setup completed successfully!"
}

# Run main function
main