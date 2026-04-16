# 🔄 How to Upgrade from V1 to V2 (Role-Based Dashboards)

The most likely reason nothing changed: **you're still running the old Docker container**.
The new zip must be extracted and the container rebuilt. Follow these steps exactly.

---

## Option A — You're on EC2 with Docker (most common)

### Step 1: SSH into your EC2
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### Step 2: Upload the new zip from your local machine
Open a NEW terminal on your local machine:
```bash
scp -i your-key.pem rms-rampex-mern-v2.zip ubuntu@YOUR_EC2_IP:/tmp/
```

### Step 3: Back on EC2 — extract and replace
```bash
# Backup your .env first
cp /opt/rms/server/.env /tmp/rms-env-backup.txt

# Remove old code (NOT the Docker volumes — MongoDB data is safe)
sudo rm -rf /opt/rms

# Extract new code
cd /tmp
unzip rms-rampex-mern-v2.zip
sudo mv rms /opt/rms

# Restore your .env
sudo cp /tmp/rms-env-backup.txt /opt/rms/server/.env
```

### Step 4: Rebuild and restart (critical step)
```bash
cd /opt/rms

# Stop old containers
docker-compose down

# Rebuild with new code (this step is what most people miss)
docker-compose build --no-cache

# Start everything fresh
docker-compose up -d

# Wait 10 seconds then check
sleep 10
docker-compose ps
```

### Step 5: Verify it worked
```bash
docker-compose logs app | tail -20
```
You should see: `✅ MongoDB connected` and `🚀 Server running on port 5000`

### Step 6: Hard refresh in your browser
Press **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac) to clear cache.
Then log in again — you'll see the role-specific dashboard.

---

## Option B — Running locally (npm run dev)

```bash
# Stop the running dev server (Ctrl+C)

# Replace your project folder with the new zip contents
# On Mac/Linux:
cd ~/your-projects-folder
rm -rf rms
unzip rms-rampex-mern-v2.zip

cd rms
npm run install:all

# Restart
npm run dev
```

Then hard-refresh browser: **Ctrl+Shift+R**

---

## 🧪 How to Confirm Role Dashboards Are Working

Log in with each account and verify:

| Login | Expected Dashboard |
|-------|--------------------|
| admin@rampex.in / admin123 | Revenue chart + pipeline + full stats |
| hr@rampex.in / hr123 | Leave requests queue + headcount |
| finance@rampex.in / finance123 | Invoice/expense charts + bank balances |
| arun@rampex.in / trainer123 | Own schedule + payment status + apply leave |
| priya@rampex.in / bdm123 | Pipeline summary + client list + log travel |

---

## ❓ Still the same dashboard?

Run this in your browser console (F12 → Console) after logging in:
```javascript
JSON.parse(atob(localStorage.getItem('rms_token').split('.')[1]))
```
This decodes your JWT. If it shows `role: "trainer"` but you're seeing admin dashboard,
the frontend wasn't rebuilt. Re-run `docker-compose build --no-cache`.

If it shows `role: "admin"` for all users, re-run the seed:
```bash
docker-compose exec app node /app/server/seed.js
```
