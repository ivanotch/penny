#!/bin/bash
set -euxo pipefail

export DEBIAN_FRONTEND=noninteractive

# 1. Add a 2 GB swap file so a 1 GB RAM t3.micro handles the full Docker stack reliably
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# 2. Install Docker Engine and Docker Compose v2 from Docker's official Ubuntu repo
apt-get update
apt-get install -y ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 3. Enable Docker on boot and allow the ubuntu user to run Docker without sudo
systemctl enable --now docker
usermod -aG docker ubuntu

# 4. Prepare the deployment directory for Penny
mkdir -p /opt/penny/nginx
chown -R ubuntu:ubuntu /opt/penny
