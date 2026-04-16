#!/bin/bash
# ============================================================
# RMS — UPDATE SCRIPT (run this if you already deployed v1)
# This stops containers, replaces code, rebuilds, restarts
# Run as: chmod +x update.sh && sudo bash update.sh
# ============================================================

set -e
APP_DIR="/opt/rms"
BACKUP_DIR="/opt/rms-backup-$(date +%Y%m%d%H%M)"

echo "🔄 RMS Update Script"
echo "===================="

# Step 1: Check if app is running
if ! command -v docker-compose &>/dev/null; then
  echo "❌ docker-compose not found. Run deploy.sh first."
  exit 1
fi

# Step 2: Backup current .env
echo "📦 Backing up config..."
mkdir -p "$BACKUP_DIR"
cp "$APP_DIR/server/.env" "$BACKUP_DIR/.env.backup" 2>/dev/null || true
echo "   Backup saved to $BACKUP_DIR"

# Step 3: Stop running containers (keep MongoDB volume safe)
echo "⏹  Stopping containers..."
cd "$APP_DIR"
docker-compose stop app nginx

# Step 4: Pull new code (if using git)
if [ -d "$APP_DIR/.git" ]; then
  echo "⬇️  Pulling latest code..."
  git pull
else
  echo "⚠️  No git repo found."
  echo "   Manually copy new files to $APP_DIR then press ENTER to continue..."
  read
fi

# Step 5: Restore .env
echo "🔑 Restoring environment config..."
cp "$BACKUP_DIR/.env.backup" "$APP_DIR/server/.env" 2>/dev/null || true

# Step 6: Rebuild app image (not MongoDB)
echo "🔨 Rebuilding app image..."
docker-compose build --no-cache app

# Step 7: Restart app and nginx
echo "▶️  Starting updated containers..."
docker-compose up -d app nginx

# Step 8: Wait and verify
sleep 5
echo ""
echo "✅ Update complete!"
docker-compose ps
echo ""
echo "📋 App logs (last 20 lines):"
docker-compose logs --tail=20 app
