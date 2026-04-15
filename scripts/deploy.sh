#!/bin/bash
# ============================================================
# RMS — EC2 Deployment Script
# Run this on a fresh Ubuntu 22.04 EC2 instance
# Usage: chmod +x deploy.sh && sudo ./deploy.sh
# ============================================================

set -e
echo "🚀 Starting RMS deployment..."

# ---- 1. System update ----
apt-get update -y && apt-get upgrade -y

# ---- 2. Install Docker ----
if ! command -v docker &> /dev/null; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
  usermod -aG docker ubuntu
fi

# ---- 3. Install Docker Compose ----
if ! command -v docker-compose &> /dev/null; then
  echo "Installing Docker Compose..."
  curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
    -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
fi

# ---- 4. Install Git ----
apt-get install -y git

# ---- 5. Clone / pull repo ----
APP_DIR="/opt/rms"
if [ -d "$APP_DIR" ]; then
  echo "Pulling latest code..."
  cd "$APP_DIR" && git pull
else
  echo "Cloning repo..."
  # Replace with your actual repo URL
  git clone https://github.com/YOUR_ORG/rms-rampex.git "$APP_DIR"
  cd "$APP_DIR"
fi

# ---- 6. Setup env file ----
if [ ! -f "$APP_DIR/server/.env" ]; then
  echo "Creating .env from example..."
  cp "$APP_DIR/server/.env.example" "$APP_DIR/server/.env"
  # Generate a random JWT secret
  JWT_SECRET=$(openssl rand -hex 32)
  sed -i "s/your_super_secret_jwt_key_change_this_in_production/$JWT_SECRET/" "$APP_DIR/server/.env"
  echo ""
  echo "⚠️  IMPORTANT: Edit $APP_DIR/server/.env with your MONGO_URI and other settings"
  echo ""
fi

# ---- 7. Generate self-signed SSL cert (replace with Let's Encrypt for production) ----
mkdir -p "$APP_DIR/nginx/ssl"
if [ ! -f "$APP_DIR/nginx/ssl/cert.pem" ]; then
  echo "Generating self-signed SSL certificate..."
  openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout "$APP_DIR/nginx/ssl/key.pem" \
    -out "$APP_DIR/nginx/ssl/cert.pem" \
    -subj "/C=IN/ST=Tamil Nadu/L=Chennai/O=RAMPeX/CN=rms.rampex.in"
fi

# ---- 8. Build & start containers ----
cd "$APP_DIR"
docker-compose down --remove-orphans 2>/dev/null || true
docker-compose build --no-cache
docker-compose up -d

# ---- 9. Wait for MongoDB to be ready ----
echo "Waiting for MongoDB..."
sleep 8

# ---- 10. Run database seed ----
echo "Running database seed..."
docker-compose exec -T app node /app/server/seed.js || echo "Seed already run or failed — continuing"

# ---- 11. Setup firewall ----
if command -v ufw &> /dev/null; then
  ufw allow 22/tcp   # SSH
  ufw allow 80/tcp   # HTTP
  ufw allow 443/tcp  # HTTPS
  ufw --force enable
fi

echo ""
echo "✅ RMS deployed successfully!"
echo ""
echo "📋 Service status:"
docker-compose ps
echo ""
echo "🔗 Access your app at: https://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo 'YOUR_EC2_IP')"
echo ""
echo "🔑 Default login credentials:"
echo "   Admin:   admin@rampex.in   / admin123"
echo "   HR:      hr@rampex.in      / hr123"
echo "   Finance: finance@rampex.in / finance123"
echo "   Trainer: arun@rampex.in    / trainer123"
echo "   BDM:     priya@rampex.in   / bdm123"
echo ""
echo "⚠️  CHANGE ALL PASSWORDS AFTER FIRST LOGIN"
