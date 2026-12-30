#!/bin/bash

# SSL Certificate Setup Script for ESP32 IoT Platform
set -e

DOMAIN=${DOMAIN:-localhost}
EMAIL=${EMAIL:-admin@localhost}
SSL_DIR="/etc/nginx/ssl"

echo "Setting up SSL certificates for domain: $DOMAIN"

# Create directories
mkdir -p $SSL_DIR/live/$DOMAIN
mkdir -p $SSL_DIR/www

# Check if certificates already exist
if [ -f "$SSL_DIR/live/$DOMAIN/fullchain.pem" ] && [ -f "$SSL_DIR/live/$DOMAIN/privkey.pem" ]; then
    echo "SSL certificates already exist for $DOMAIN"
    
    # Check if certificates are still valid (more than 30 days)
    if openssl x509 -checkend 2592000 -noout -in "$SSL_DIR/live/$DOMAIN/fullchain.pem" >/dev/null 2>&1; then
        echo "SSL certificates are still valid for more than 30 days"
        exit 0
    else
        echo "SSL certificates expire within 30 days, renewing..."
    fi
fi

# Function to generate self-signed certificates for testing
generate_self_signed() {
    echo "Generating self-signed certificate for testing..."
    
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$SSL_DIR/live/$DOMAIN/privkey.pem" \
        -out "$SSL_DIR/live/$DOMAIN/fullchain.pem" \
        -subj "/C=US/ST=State/L=City/O=Organization/OU=OrgUnit/CN=$DOMAIN"
    
    cp "$SSL_DIR/live/$DOMAIN/fullchain.pem" "$SSL_DIR/live/$DOMAIN/chain.pem"
    
    echo "Self-signed certificate generated successfully"
}

# Function to obtain Let's Encrypt certificate
obtain_letsencrypt() {
    echo "Obtaining Let's Encrypt certificate..."
    
    # Check if certbot is available
    if ! command -v certbot &> /dev/null; then
        echo "Certbot not found, installing..."
        apk add --no-cache certbot certbot-nginx
    fi
    
    # Obtain certificate
    certbot certonly \
        --webroot \
        --webroot-path=/var/www/certbot \
        --email $EMAIL \
        --agree-tos \
        --no-eff-email \
        --force-renewal \
        -d $DOMAIN
    
    # Copy certificates to nginx directory
    cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem "$SSL_DIR/live/$DOMAIN/"
    cp /etc/letsencrypt/live/$DOMAIN/privkey.pem "$SSL_DIR/live/$DOMAIN/"
    cp /etc/letsencrypt/live/$DOMAIN/chain.pem "$SSL_DIR/live/$DOMAIN/"
    
    echo "Let's Encrypt certificate obtained successfully"
}

# Main logic
if [ "$DOMAIN" = "localhost" ] || [ "$DOMAIN" = "127.0.0.1" ]; then
    generate_self_signed
else
    # Try to obtain Let's Encrypt certificate, fallback to self-signed
    if obtain_letsencrypt; then
        echo "SSL setup completed with Let's Encrypt certificate"
    else
        echo "Failed to obtain Let's Encrypt certificate, falling back to self-signed"
        generate_self_signed
    fi
fi

# Set proper permissions
chmod 644 "$SSL_DIR/live/$DOMAIN/fullchain.pem"
chmod 600 "$SSL_DIR/live/$DOMAIN/privkey.pem"
chmod 644 "$SSL_DIR/live/$DOMAIN/chain.pem"

echo "SSL certificate setup completed for $DOMAIN"