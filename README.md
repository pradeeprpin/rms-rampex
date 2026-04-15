# RMS — RAMPeX Management System

A full-stack MERN application for managing training operations, finance, CRM, HR, and business travel.

---

## 🏗 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS        |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB (Mongoose ODM)              |
| Auth       | JWT (role-based)                    |
| Deployment | Docker, Docker Compose, Nginx, EC2  |

---

## 📦 Modules

| # | Module             | Roles with Full Access       |
|---|--------------------|------------------------------|
| 1 | TMS (Training Ops) | Admin, HR                    |
| 2 | Finance            | Admin, Finance               |
| 3 | CRM                | Admin, BDM, HR               |
| 4 | HR Management      | Admin, HR                    |
| 5 | Business Travel    | Admin, HR, Finance, BDM      |

---

## 🔑 Default Login Credentials (after seed)

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@rampex.in        | admin123     |
| HR      | hr@rampex.in           | hr123        |
| Finance | finance@rampex.in      | finance123   |
| Trainer | arun@rampex.in         | trainer123   |
| BDM     | priya@rampex.in        | bdm123       |

> ⚠️ **Change all passwords immediately after first login in production.**

---

## 🚀 Deployment — AWS EC2 (Recommended)

### Step 1 — Launch EC2 Instance

- **AMI**: Ubuntu Server 22.04 LTS
- **Instance type**: t3.small (minimum), t3.medium (recommended)
- **Storage**: 20 GB gp3
- **Security Group — Inbound Rules**:

| Type  | Protocol | Port | Source    |
|-------|----------|------|-----------|
| SSH   | TCP      | 22   | Your IP   |
| HTTP  | TCP      | 80   | 0.0.0.0/0 |
| HTTPS | TCP      | 443  | 0.0.0.0/0 |

### Step 2 — Connect to EC2

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### Step 3 — Upload the Code

**Option A — via Git (recommended)**
```bash
# On EC2:
git clone https://github.com/YOUR_ORG/rms-rampex.git /opt/rms
cd /opt/rms
```

**Option B — via SCP from your local machine**
```bash
scp -i your-key.pem -r ./rms ubuntu@YOUR_EC2_IP:/opt/rms
```

### Step 4 — Configure Environment

```bash
cd /opt/rms
cp server/.env.example server/.env
nano server/.env
```

Edit these values:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://mongodb:27017/rms_rampex
JWT_SECRET=CHANGE_THIS_TO_A_LONG_RANDOM_STRING
JWT_EXPIRE=7d
CLIENT_URL=https://YOUR_DOMAIN_OR_IP
```

Generate a secure JWT secret:
```bash
openssl rand -hex 32
```

### Step 5 — Run Deployment Script

```bash
chmod +x /opt/rms/scripts/deploy.sh
sudo /opt/rms/scripts/deploy.sh
```

This will:
1. Install Docker + Docker Compose
2. Build the React frontend
3. Build the Node.js Docker image
4. Start MongoDB, App, and Nginx containers
5. Generate a self-signed SSL certificate
6. Run the database seed

### Step 6 — Verify

```bash
# Check containers are running
docker-compose -f /opt/rms/docker-compose.yml ps

# Check app logs
docker-compose -f /opt/rms/docker-compose.yml logs app

# Check MongoDB logs
docker-compose -f /opt/rms/docker-compose.yml logs mongodb
```

Visit: `https://YOUR_EC2_PUBLIC_IP`

---

## 🌐 Custom Domain + Let's Encrypt SSL

If you have a domain pointing to your EC2:

```bash
# Install Certbot
sudo apt install certbot -y

# Stop nginx temporarily
docker-compose stop nginx

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com

# Copy certs
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem /opt/rms/nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem   /opt/rms/nginx/ssl/key.pem

# Update nginx.conf: replace server_name _ with server_name yourdomain.com

# Restart nginx
docker-compose start nginx
```

---

## 💻 Local Development

### Prerequisites
- Node.js 18+
- MongoDB running locally OR MongoDB Atlas URI

### Setup

```bash
# Clone
git clone https://github.com/YOUR_ORG/rms-rampex.git
cd rms-rampex

# Install all dependencies
npm run install:all

# Configure environment
cp server/.env.example server/.env
# Edit server/.env — set MONGO_URI to your local MongoDB

# Seed database
cd server && node seed.js && cd ..

# Start dev servers (runs both frontend + backend)
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

---

## 🐳 Docker (Local)

```bash
# Build and run with Docker Compose
docker-compose up --build

# Seed the database
docker-compose exec app node /app/server/seed.js

# Stop everything
docker-compose down

# Stop and remove volumes (wipes database)
docker-compose down -v
```

---

## 📁 Project Structure

```
rms/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── api/               # Axios instance + React Query hooks
│   │   ├── components/
│   │   │   ├── common/        # Shared UI: Table, Modal, Badge, etc.
│   │   │   └── layout/        # Sidebar + Layout wrapper
│   │   ├── context/           # AuthContext (JWT)
│   │   ├── pages/
│   │   │   ├── auth/          # Login
│   │   │   ├── tms/           # Training Engagements
│   │   │   ├── finance/       # Invoices, Expenses, Cashbook
│   │   │   ├── crm/           # Clients, Pipeline
│   │   │   ├── hr/            # Employees, Leaves, Payroll, Skills
│   │   │   └── travel/        # Travel Logs
│   │   └── App.jsx            # Router
│   └── index.html
│
├── server/                    # Express backend
│   ├── middleware/auth.js     # JWT + role guard
│   ├── models/                # Mongoose models
│   │   ├── User.js
│   │   ├── Employee.js
│   │   ├── Engagement.js
│   │   ├── Client.js
│   │   ├── Finance.js         # Invoice, Expense, Account
│   │   ├── Leave.js
│   │   └── Travel.js
│   ├── routes/                # Express routers
│   │   ├── auth.js
│   │   ├── tms.js
│   │   ├── finance.js
│   │   ├── crm.js
│   │   ├── hr.js
│   │   └── travel.js
│   ├── seed.js                # DB seed script
│   ├── index.js               # Entry point
│   └── .env.example
│
├── nginx/nginx.conf           # Reverse proxy config
├── scripts/deploy.sh          # One-click EC2 deploy
├── Dockerfile                 # Multi-stage build
├── docker-compose.yml         # Full stack orchestration
└── README.md
```

---

## 🔄 Updating the App on EC2

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
cd /opt/rms
git pull
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

## 🔧 Useful Commands

```bash
# View live logs
docker-compose logs -f app

# Access MongoDB shell
docker-compose exec mongodb mongosh rms_rampex

# Re-run seed (adds demo data)
docker-compose exec app node /app/server/seed.js

# Backup MongoDB
docker-compose exec mongodb mongodump --db rms_rampex --out /tmp/backup
docker cp rms_mongo:/tmp/backup ./mongo-backup-$(date +%Y%m%d)

# Restore MongoDB
docker cp ./mongo-backup rms_mongo:/tmp/restore
docker-compose exec mongodb mongorestore /tmp/restore
```

---

## 🛡 Security Checklist (Before Go-Live)

- [ ] Change all default passwords
- [ ] Set a strong `JWT_SECRET` (min 32 chars)
- [ ] Enable HTTPS with a real SSL certificate (Let's Encrypt)
- [ ] Restrict EC2 Security Group SSH to your IP only
- [ ] Set up MongoDB authentication (add `MONGO_USER` / `MONGO_PASSWORD`)
- [ ] Enable automatic EC2 backups (AWS Backup or snapshot schedule)
- [ ] Configure `NODE_ENV=production` in `.env`

---

## 📞 API Reference

All endpoints require `Authorization: Bearer <token>` header except `/api/auth/login`.

| Method | Endpoint                              | Access            |
|--------|---------------------------------------|-------------------|
| POST   | /api/auth/login                       | Public            |
| GET    | /api/auth/me                          | All roles         |
| POST   | /api/auth/register                    | Admin             |
| GET    | /api/tms                              | All roles         |
| POST   | /api/tms                              | Admin, HR         |
| PUT    | /api/tms/:id                          | Admin, HR, Finance|
| GET    | /api/finance/invoices                 | Admin, Finance    |
| POST   | /api/finance/invoices                 | Admin, Finance    |
| GET    | /api/finance/accounts                 | Admin, Finance    |
| POST   | /api/finance/accounts/:id/transactions| Admin, Finance    |
| GET    | /api/crm                              | All roles         |
| POST   | /api/crm                              | Admin, BDM, HR    |
| GET    | /api/hr                               | Admin, HR, Trainer|
| POST   | /api/hr                               | Admin, HR         |
| PATCH  | /api/hr/leaves/:id/status             | Admin, HR         |
| GET    | /api/travel                           | All roles         |
| PATCH  | /api/travel/:id/status                | Admin, HR, Finance|

---

*Built for RAMPeX · MERN Stack · EC2 Deployed*
