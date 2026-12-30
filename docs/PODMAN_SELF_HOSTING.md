# Podman Self-Hosting Guide for ESP32 IoT Platform

This guide covers self-hosting the ESP32 IoT Platform using **Podman** instead of Docker, providing enhanced security through rootless containers and better systemd integration.

## Table of Contents

- [Why Podman?](#why-podman)
- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Management](#management)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Advanced Features](#advanced-features)

## Why Podman?

Podman offers several advantages over Docker for self-hosting:

- **Rootless by design**: Enhanced security through user namespaces
- **Systemd integration**: Native systemd service management
- **Pod support**: Better container grouping and management
- **No daemon**: Direct container execution without background daemon
- **Drop-in replacement**: Compatible with Docker commands and compose files
- **Enhanced security**: SELinux integration and better isolation

## Quick Start

```bash
# 1. Clone the repository
git clone <your-repo-url> ~/esp32-iot-platform
cd ~/esp32-iot-platform

# 2. Install Podman (run as root)
sudo ./scripts/podman-setup.sh

# 3. Switch to regular user and deploy
su - $USER
cd ~/esp32-iot-platform
./deploy-podman.sh
```

Your application will be available at:
- HTTP: `http://localhost:8080`
- HTTPS: `https://localhost:8443`

## Prerequisites

### System Requirements

- **Operating System**: Ubuntu 20.04+ or Debian 11+
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: 20GB free space
- **CPU**: 2 cores minimum (4 cores recommended)
- **Network**: Internet connection for initial setup

### Software Requirements

The setup script will install these automatically:

- Podman 3.0+
- podman-compose
- systemd (with user services enabled)
- Git
- curl, wget, jq
- Additional security tools (fail2ban, UFW)

## Installation

### Automated Installation

Run the Podman setup script as root:

```bash
sudo ./scripts/podman-setup.sh
```

This script will:
- Install Podman and required dependencies
- Configure rootless operation
- Set up user namespaces and cgroups
- Configure firewall and security
- Optimize system settings
- Verify the installation

### Manual Installation

<details>
<summary>Click to expand manual installation steps</summary>

1. **Install Podman**:
   ```bash
   # Ubuntu 22.04+
   sudo apt update
   sudo apt install -y podman

   # Ubuntu 20.04 (using Kubic repository)
   sudo sh -c "echo 'deb http://download.opensuse.org/repositories/devel:/kubic:/libcontainers:/stable/xUbuntu_20.04/ /' > /etc/apt/sources.list.d/devel:kubic:libcontainers:stable.list"
   wget -nv https://download.opensuse.org/repositories/devel:kubic:libcontainers:stable/xUbuntu_20.04/Release.key -O- | sudo apt-key add -
   sudo apt update
   sudo apt install -y podman
   ```

2. **Install podman-compose**:
   ```bash
   sudo apt install -y python3-pip
   sudo pip3 install podman-compose
   ```

3. **Configure rootless operation**:
   ```bash
   # Set up subuid/subgid
   sudo usermod --add-subuids 100000-165535 --add-subgids 100000-165535 $USER
   
   # Enable lingering
   sudo loginctl enable-linger $USER
   
   # Configure containers
   mkdir -p ~/.config/containers
   ```

</details>

## Configuration

### Environment Variables

Edit the `.env` file to configure your deployment:

```bash
cp .env.example .env
nano .env
```

Key configuration options:

```env
# Basic Configuration
NODE_ENV=production
DOMAIN=your-domain.com
EMAIL=admin@your-domain.com

# Podman-specific Configuration
UID=1000  # Your user ID
GID=1000  # Your group ID
XDG_RUNTIME_DIR=/run/user/1000

# SSL Configuration
SSL_EMAIL=admin@your-domain.com

# Auto-update Configuration
AUTO_UPDATE_SCHEDULE=0 2 * * *
```

### DNS Configuration

For custom domains, configure your DNS provider:

1. **A Record**: Point your domain to your server's IP
   ```
   Type: A
   Name: @ (or your subdomain)
   Value: YOUR_SERVER_IP
   TTL: 300 (5 minutes)
   ```

2. **CNAME Record** (optional for www):
   ```
   Type: CNAME
   Name: www
   Value: your-domain.com
   ```

### Firewall Configuration

The setup script configures UFW automatically, but you can adjust manually:

```bash
# Check current rules
sudo ufw status

# Allow additional ports if needed
sudo ufw allow 8080/tcp
sudo ufw allow 8443/tcp

# For custom SSH port
sudo ufw allow 2222/tcp
```

## Deployment

### Using the Deployment Script

The `deploy-podman.sh` script handles the complete deployment process:

```bash
# Full deployment
./deploy-podman.sh

# Available commands
./deploy-podman.sh deploy    # Full deployment (default)
./deploy-podman.sh backup    # Create backup only
./deploy-podman.sh status    # Show service status
./deploy-podman.sh logs      # Show service logs
./deploy-podman.sh restart   # Restart services
./deploy-podman.sh stop      # Stop services
./deploy-podman.sh start     # Start services
./deploy-podman.sh update    # Update code and restart
./deploy-podman.sh build     # Build container image only
```

### Manual Deployment

For more control, you can deploy manually:

```bash
# Build the container image
podman build -f Containerfile -t localhost/esp32-iot-platform:latest .

# Start with systemd quadlet
systemctl --user enable --now esp32-iot-platform.service

# Or use podman-compose
podman-compose up -d
```

## Management

### Systemd Service Management

Podman integrates with systemd for service management:

```bash
# Check service status
systemctl --user status esp32-iot-platform.service

# View logs
journalctl --user -f -u esp32-iot-platform.service

# Restart service
systemctl --user restart esp32-iot-platform.service

# Stop service
systemctl --user stop esp32-iot-platform.service

# Start service
systemctl --user start esp32-iot-platform.service

# Enable auto-start on boot
systemctl --user enable esp32-iot-platform.service
```

### Container Management

Direct Podman container management:

```bash
# List running containers
podman ps

# View container logs
podman logs -f esp32-iot-platform

# Execute commands in container
podman exec -it esp32-iot-platform /bin/bash

# Inspect container
podman inspect esp32-iot-platform

# Update containers
podman auto-update --dry-run
podman auto-update
```

### Health Monitoring

The deployment includes automatic health monitoring:

```bash
# Check health status
systemctl --user status esp32-health-monitor.timer

# View health logs
journalctl --user -u esp32-health-monitor.service

# Manual health check
curl -f http://localhost:8080/health
```

## Security

### Rootless Security Benefits

- **User namespaces**: Containers run in isolated user namespaces
- **No root daemon**: No privileged daemon process
- **Limited system access**: Reduced attack surface
- **SELinux integration**: Enhanced mandatory access controls

### Security Best Practices

1. **Regular Updates**:
   ```bash
   # Update system packages
   sudo apt update && sudo apt upgrade

   # Update container images
   podman auto-update
   ```

2. **Firewall Configuration**:
   ```bash
   # Only allow necessary ports
   sudo ufw status
   ```

3. **SSL/TLS Configuration**:
   - Always use HTTPS in production
   - Regular certificate renewal
   - Strong cipher suites

4. **Monitoring**:
   ```bash
   # Check for failed login attempts
   sudo journalctl -u fail2ban.service

   # Monitor system resources
   systemctl --user status
   ```

### Security Hardening

<details>
<summary>Additional security measures</summary>

1. **SSH Hardening**:
   ```bash
   # Disable root login
   sudo sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
   
   # Change SSH port
   sudo sed -i 's/#Port 22/Port 2222/' /etc/ssh/sshd_config
   
   # Restart SSH service
   sudo systemctl restart ssh
   ```

2. **Automatic Updates**:
   ```bash
   # Install unattended-upgrades
   sudo apt install -y unattended-upgrades
   sudo dpkg-reconfigure -plow unattended-upgrades
   ```

3. **Log Monitoring**:
   ```bash
   # Install logwatch
   sudo apt install -y logwatch
   sudo logwatch --detail high --mailto admin@your-domain.com
   ```

</details>

## Troubleshooting

### Common Issues

#### 1. Permission Denied Errors

```bash
# Fix subuid/subgid configuration
sudo usermod --add-subuids 100000-165535 --add-subgids 100000-165535 $USER

# Reset Podman storage
podman system reset

# Restart user session
sudo loginctl terminate-user $USER
```

#### 2. Port Conflicts

```bash
# Check what's using the port
sudo netstat -tulnp | grep 8080

# Kill conflicting process
sudo kill $(sudo lsof -t -i:8080)

# Use different ports in .env file
echo "HTTP_PORT=9080" >> .env
echo "HTTPS_PORT=9443" >> .env
```

#### 3. SSL Certificate Issues

```bash
# Check certificate status
openssl x509 -in ~/esp32-iot-platform/podman/ssl/fullchain.pem -text -noout

# Regenerate self-signed certificates
cd ~/esp32-iot-platform/podman/ssl
./ssl-setup.sh

# For Let's Encrypt issues
podman run --rm -v $(pwd)/ssl:/etc/letsencrypt:Z certbot/certbot certificates
```

#### 4. Container Won't Start

```bash
# Check systemd service status
systemctl --user status esp32-iot-platform.service

# View detailed logs
journalctl --user -xe -u esp32-iot-platform.service

# Check Podman logs
podman logs esp32-iot-platform

# Verify image exists
podman images localhost/esp32-iot-platform
```

#### 5. Network Connectivity Issues

```bash
# Check Podman networks
podman network ls

# Recreate network
podman network rm esp32-network
systemctl --user restart esp32-network.service

# Test connectivity
podman run --rm --network esp32-network alpine ping -c 3 google.com
```

### Log Analysis

```bash
# View deployment logs
tail -f ~/esp32-deployment.log

# View application logs
journalctl --user -f -u esp32-iot-platform.service

# View nginx logs
tail -f ~/esp32-iot-platform/logs/access.log
tail -f ~/esp32-iot-platform/logs/error.log

# View system logs
sudo journalctl -f
```

### Performance Issues

```bash
# Check system resources
htop
podman stats

# Check disk usage
df -h
podman system df

# Clean up unused resources
podman system prune -a
```

## Advanced Features

### Pod Management

Podman supports Kubernetes-style pods for better container grouping:

```bash
# Create a pod
podman pod create --name esp32-pod -p 8080:8080 -p 8443:8443

# Run containers in the pod
podman run -d --pod esp32-pod --name esp32-web localhost/esp32-iot-platform:latest
podman run -d --pod esp32-pod --name esp32-certbot certbot/certbot:latest

# Manage the entire pod
podman pod stop esp32-pod
podman pod start esp32-pod
```

### Auto-Updates

Configure automatic container updates:

```bash
# Label containers for auto-update
podman run -d --label "io.containers.autoupdate=registry" \
  --name esp32-iot-platform localhost/esp32-iot-platform:latest

# Run auto-update
podman auto-update

# Schedule with systemd timer (already configured by deployment script)
systemctl --user status esp32-auto-update.timer
```

### Custom Networking

```bash
# Create custom network with specific subnet
podman network create --subnet 10.89.0.0/24 esp32-custom

# Use custom DNS
podman network create --dns 8.8.8.8 esp32-dns
```

### Resource Limits

```bash
# Run with resource limits
podman run -d \
  --memory 512m \
  --cpus 1.0 \
  --name esp32-iot-platform \
  localhost/esp32-iot-platform:latest
```

### Backup and Restore

```bash
# Create full backup
./deploy-podman.sh backup

# Backup containers and volumes
podman save -o esp32-backup.tar localhost/esp32-iot-platform:latest
tar -czf volumes-backup.tar.gz ~/esp32-iot-platform/

# Restore from backup
podman load -i esp32-backup.tar
tar -xzf volumes-backup.tar.gz -C ~/
```

## Monitoring and Logging

### Monitoring Setup

The deployment includes comprehensive monitoring:

```bash
# Health monitoring timer
systemctl --user status esp32-health-monitor.timer

# Auto-update timer
systemctl --user status esp32-auto-update.timer

# Log rotation timer
systemctl --user status esp32-logrotate.timer

# SSL certificate renewal timer
systemctl --user status ssl-cert-renewal.timer
```

### Log Management

```bash
# Configure log rotation
cat ~/.config/logrotate/esp32-iot-platform

# View rotated logs
ls -la ~/esp32-iot-platform/logs/

# Stream logs in real-time
podman logs -f esp32-iot-platform
```

### External Monitoring

For production deployments, consider external monitoring:

- **Uptime monitoring**: UptimeRobot, StatusCake
- **Log aggregation**: ELK Stack, Grafana Loki
- **Metrics collection**: Prometheus + Grafana
- **Alerting**: PagerDuty, Slack notifications

## Scaling and Load Balancing

### Horizontal Scaling

```bash
# Run multiple instances with different ports
podman run -d -p 8081:8080 --name esp32-instance-2 localhost/esp32-iot-platform:latest
podman run -d -p 8082:8080 --name esp32-instance-3 localhost/esp32-iot-platform:latest

# Use nginx for load balancing
# Configure upstream servers in nginx.conf
```

### Vertical Scaling

```bash
# Increase resource limits
podman update --memory 2g --cpus 2.0 esp32-iot-platform
```

## Integration with CI/CD

### GitHub Actions Integration

Update your `.github/workflows/deploy.yml` for Podman:

```yaml
- name: Deploy to server
  uses: appleboy/ssh-action@v1.0.3
  with:
    host: ${{ secrets.HOST }}
    username: ${{ secrets.USERNAME }}
    key: ${{ secrets.SSH_KEY }}
    script: |
      cd ~/esp32-iot-platform
      git pull origin main
      ./deploy-podman.sh update
```

## Support and Resources

### Getting Help

1. **Check logs first**:
   ```bash
   journalctl --user -xe -u esp32-iot-platform.service
   ```

2. **Community resources**:
   - Podman Documentation: https://docs.podman.io/
   - GitHub Issues: Create an issue in your repository
   - Stack Overflow: Tag questions with `podman` and `esp32`

3. **Professional support**:
   - Consider professional consulting for production deployments
   - Red Hat support for enterprise environments

### Useful Commands Reference

```bash
# System information
podman info
systemctl --user status

# Resource usage
podman stats
df -h

# Network debugging
podman network ls
ss -tulnp

# Security checks
sudo fail2ban-client status
sudo ufw status verbose

# Updates
sudo apt update && sudo apt upgrade
podman auto-update
```

## License and Contributing

This self-hosting guide is part of the ESP32 IoT Platform project. See the main repository for:

- License information
- Contributing guidelines
- Code of conduct
- Development setup

---

**Need help?** Check the [troubleshooting section](#troubleshooting) or create an issue in the repository.