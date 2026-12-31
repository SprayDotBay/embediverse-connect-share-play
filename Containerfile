# Multi-stage build for ESP32 IoT Platform using Podman
FROM docker.io/library/node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM docker.io/library/nginx:alpine AS production

# Install required packages
RUN apk add --no-cache \
    curl \
    ca-certificates \
    openssl \
    shadow

# Create nginx user with specific UID/GID for rootless compatibility
RUN groupmod -g 1001 nginx && usermod -u 1001 -g 1001 nginx

# Copy built application
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY podman/nginx/nginx.conf /etc/nginx/nginx.conf
COPY podman/nginx/default.conf /etc/nginx/conf.d/default.conf

# Create directories for SSL certificates with proper permissions
RUN mkdir -p /etc/nginx/ssl && \
    chown -R nginx:nginx /etc/nginx/ssl && \
    chmod 755 /etc/nginx/ssl

# Copy SSL setup script
COPY podman/ssl/ssl-setup.sh /usr/local/bin/ssl-setup.sh
RUN chmod +x /usr/local/bin/ssl-setup.sh

# Add health endpoint
RUN echo '<!DOCTYPE html><html><body><h1>OK</h1></body></html>' > /usr/share/nginx/html/health

# Set proper permissions for rootless operation
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown nginx:nginx /var/run/nginx.pid

# Run as nginx user for security
USER nginx

EXPOSE 8080 8443

# Use exec form for better signal handling
CMD ["nginx", "-g", "daemon off;"]