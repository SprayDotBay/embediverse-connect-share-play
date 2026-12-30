# Self-Hosting ESP32 IoT Platform

This guide provides comprehensive instructions for self-hosting the ESP32 IoT Platform on your own infrastructure with Docker, SSL/TLS certificates, monitoring, and automated deployments.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd esp32-iot-platform

# Copy environment configuration
cp .env.example .env

# Edit configuration (required)
nano .env

# Run deployment script
sudo ./deploy.sh
```

## 📋 Prerequisites

### System Requirements

- **Operating System**: Ubuntu 20.04+ or similar Linux distribution
- **RAM**: Minimum 2GB, recommended 4GB+
- **Storage**: Minimum 10GB free space
- **CPU**: 2+ cores recommended
- **Network**: Public IP address and domain name (for production)

### Required Software

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt install git curl nginx-utils -y

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

## 🔧 Configuration

### 1. Environment Setup

Create and configure your environment file:

```bash
cp .env.example .env
```

**Critical configurations to update:**

```env
# Your domain name
DOMAIN=your-domain.com

# Your email (for SSL certificates)
EMAIL=admin@your-domain.com

# SSL configuration
SSL_EMAIL=admin@your-domain.com
```

### 2. DNS Configuration

Point your domain to your server:

```dns
Type: A
Name: @
Value: YOUR_SERVER_IP

Type: A  
Name: www
Value: YOUR_SERVER_IP
```

### 3. Firewall Configuration

```bash
# Allow HTTP and HTTPS traffic
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH
sudo ufw enable
```

## 🐳 Docker Deployment

### Architecture Overview

```mermaid
graph TB
    Internet[Internet] --> LB[Load Balancer/Nginx]
    LB --> App[ESP32 IoT Platform]
    LB --> SSL[SSL Termination]
    SSL --> LE[Let's Encrypt]
    App --> Logs[Log Files]
    Watchtower[Watchtower] --> App
    Monitor[Health Monitor] --> App
```

### Services Included

- **esp32-iot-platform**: Main application container
- **certbot**: SSL certificate management
- **watchtower**: Automatic container updates
- **nginx**: Reverse proxy with SSL termination

### Manual Deployment

```bash
# Build and start services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Stop services
docker-compose down
```

## 🔐 SSL/TLS Configuration

### Automatic SSL with Let's Encrypt

The platform automatically obtains and renews SSL certificates:

```bash
# SSL certificates are automatically managed
# Check certificate status
docker exec esp32-iot-platform openssl x509 -in /etc/nginx/ssl/live/your-domain.com/fullchain.pem -text -noout
```

### Manual SSL Setup

For custom certificates:

```bash
# Place your certificates in docker/ssl/
cp your-cert.pem docker/ssl/live/your-domain.com/fullchain.pem
cp your-key.pem docker/ssl/live/your-domain.com/privkey.pem
cp your-chain.pem docker/ssl/live/your-domain.com/chain.pem

# Restart nginx
docker-compose restart esp32-iot-platform
```

## 🔄 CI/CD Pipeline

### GitHub Actions Setup

1. **Repository Secrets** (Settings → Secrets → Actions):
   ```
   HOST: your-server-ip
   USERNAME: your-ssh-username
   SSH_KEY: your-private-ssh-key
   PORT: 22
   SLACK_WEBHOOK_URL: (optional)
   ```

2. **Automated Deployment**: Push to `main` branch triggers deployment

3. **Manual Deployment**: Use GitHub Actions "workflow_dispatch"

### Deployment Script Features

```bash
# Full deployment
sudo ./deploy.sh

# Backup only
sudo ./deploy.sh backup

# View status
sudo ./deploy.sh status

# View logs
sudo ./deploy.sh logs

# Update application
sudo ./deploy.sh update
```

## 📊 Monitoring & Maintenance

### Health Monitoring

```bash
# Check application health
curl -f http://localhost/health

# Check SSL certificate expiry
openssl x509 -checkend 2592000 -noout -in /etc/nginx/ssl/live/your-domain.com/fullchain.pem
```

### Log Management

```bash
# Application logs
docker-compose logs -f esp32-iot-platform

# Nginx access logs
tail -f logs/access.log

# Error logs
tail -f logs/error.log

# Deployment logs
tail -f /var/log/esp32-deployment.log
```

### Backup Strategy

```bash
# Manual backup
sudo ./deploy.sh backup

# Automated backups are created before each deployment
# Backups stored in: /opt/backups/esp32-iot-platform/
```

## 🔧 Customization

### Custom Nginx Configuration

1. Edit `docker/nginx/default.conf`
2. Restart services: `docker-compose restart`

### Custom SSL Configuration

1. Modify `docker/ssl/ssl-setup.sh`
2. Update `docker/nginx/default.conf` SSL settings
3. Restart services

### Environment Variables

Add custom variables to `.env`:

```env
# Custom API endpoints
CUSTOM_API_URL=https://api.example.com

# Feature flags
ENABLE_ANALYTICS=true
ENABLE_MONITORING=true
```

## 🚨 Troubleshooting

### Common Issues

**1. SSL Certificate Issues**
```bash
# Check certificate validity
openssl x509 -in /etc/nginx/ssl/live/your-domain.com/fullchain.pem -text -noout

# Manually renew certificate
docker-compose exec certbot certbot renew --dry-run
```

**2. Port Conflicts**
```bash
# Check what's using port 80/443
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443

# Stop conflicting services
sudo systemctl stop apache2  # if apache is running
sudo systemctl stop nginx    # if system nginx is running
```

**3. Permission Issues**
```bash
# Fix ownership
sudo chown -R $USER:$USER /opt/esp32-iot-platform
sudo chmod +x deploy.sh
sudo chmod +x docker/ssl/ssl-setup.sh
```

**4. Docker Issues**
```bash
# Clean up Docker
docker system prune -a
docker volume prune

# Rebuild containers
docker-compose down
docker-compose up -d --build --force-recreate
```

### Performance Optimization

**1. Resource Limits**
```yaml
# Add to docker-compose.yml
deploy:
  resources:
    limits:
      memory: 1G
      cpus: '0.5'
```

**2. Nginx Optimization**
```nginx
# In docker/nginx/nginx.conf
worker_processes auto;
worker_connections 2048;
keepalive_timeout 30;
```

## 🔒 Security Best Practices

### Server Hardening

```bash
# Update system regularly
sudo apt update && sudo apt upgrade -y

# Configure fail2ban
sudo apt install fail2ban -y
sudo systemctl enable fail2ban

# Disable root SSH login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart ssh
```

### Application Security

1. **Regular Updates**: Watchtower handles automatic updates
2. **SSL/TLS**: Strong cipher suites and HSTS enabled
3. **Rate Limiting**: Built-in protection against abuse
4. **Security Headers**: CSP, HSTS, X-Frame-Options configured

### Monitoring

```bash
# Check for security updates
sudo apt list --upgradable

# Monitor failed login attempts
sudo tail -f /var/log/auth.log

# Check Docker security
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image esp32-iot-platform:latest
```

## 📈 Scaling & High Availability

### Load Balancing

For high-traffic deployments:

```yaml
# docker-compose.yml
services:
  esp32-iot-platform-1:
    # ... configuration
  esp32-iot-platform-2:
    # ... configuration
  
  nginx-lb:
    image: nginx:alpine
    # Load balancer configuration
```

### Database Integration

For persistent data:

```yaml
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: esp32iot
      POSTGRES_USER: esp32user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

## 🆘 Support & Maintenance

### Regular Maintenance Tasks

```bash
# Weekly tasks (create a cron job)
0 2 * * 0 /opt/esp32-iot-platform/deploy.sh backup
0 3 * * 0 docker system prune -f
0 4 * * 0 /opt/esp32-iot-platform/deploy.sh update
```

### Health Checks

```bash
# Create monitoring script
#!/bin/bash
if ! curl -f http://localhost/health >/dev/null 2>&1; then
    echo "Application unhealthy, restarting..."
    cd /opt/esp32-iot-platform && docker-compose restart
fi
```

### Getting Help

1. **Check logs first**: `sudo ./deploy.sh logs`
2. **Review configuration**: Ensure `.env` is correct
3. **Test connectivity**: Check DNS, firewall, SSL
4. **GitHub Issues**: Report bugs with logs and configuration

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Ubuntu Server Guide](https://ubuntu.com/server/docs)

## 📄 License & Contributing

This self-hosting setup is part of the ESP32 IoT Platform project. Contributions welcome!

---

**Need help?** Create an issue with your configuration details and error logs.