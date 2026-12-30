# MovieBox Stremio Addon - Deployment Guide

Complete guide for deploying the MovieBox Stremio Addon to various platforms.

## Table of Contents

1. [Vercel (Recommended)](#vercel-recommended)
2. [Docker](#docker)
3. [Railway](#railway)
4. [Render](#render)
5. [Self-Hosted VPS](#self-hosted-vps)
6. [Cloudflare Tunnel](#cloudflare-tunnel)
7. [Fly.io](#flyio)

---

## Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications. Deployments are automatic and free.

### Prerequisites

- GitHub account
- Vercel account (free)

### Deployment Steps

1. **Push code to GitHub**:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/moviebox-addon.git
git push -u origin main
```

2. **Connect to Vercel**:
   - Visit https://vercel.com
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment** (optional):
   - Environment variables are pre-configured
   - Can be modified in Vercel dashboard under "Settings" → "Environment Variables"

4. **Deploy**:
   - Click "Deploy"
   - Vercel automatically builds and deploys

5. **Access Your Addon**:
   - Your addon will be at: `https://your-project.vercel.app`
   - Manifest URL: `https://your-project.vercel.app/manifest.json`

### Automatic Deployments

- Every push to `main` branch triggers a deployment
- Preview deployments for pull requests
- Automatic rollback on failed builds

### Troubleshooting Vercel

**Build fails**:
- Check build logs in Vercel dashboard
- Ensure `pnpm-lock.yaml` is committed
- Run `pnpm build` locally to test

**Environment variables not set**:
- Add to Vercel "Settings" → "Environment Variables"
- Redeploy after adding variables

---

## Docker

Docker allows you to containerize the application for deployment anywhere.

### Build Docker Image

```bash
docker build -t moviebox-addon:latest .
```

### Run Locally

```bash
docker run -p 3000:3000 moviebox-addon:latest
```

Access at: http://localhost:3000

### Run with Environment Variables

```bash
docker run \
  -p 3000:3000 \
  -e CACHE_METADATA_TTL_HOURS=24 \
  -e CACHE_STREAMS_TTL_HOURS=4 \
  moviebox-addon:latest
```

### Docker Compose

```bash
docker-compose up
```

Access at: http://localhost:3000

### Push to Docker Registry

**Docker Hub**:
```bash
docker tag moviebox-addon:latest YOUR_USERNAME/moviebox-addon:latest
docker push YOUR_USERNAME/moviebox-addon:latest
```

**GitHub Container Registry**:
```bash
docker tag moviebox-addon:latest ghcr.io/YOUR_USERNAME/moviebox-addon:latest
docker push ghcr.io/YOUR_USERNAME/moviebox-addon:latest
```

---

## Railway

Railway offers simple deployment with GitHub integration.

### Prerequisites

- GitHub account
- Railway account (free tier available)

### Deployment Steps

1. **Visit Railway**:
   - Go to https://railway.app
   - Click "Login with GitHub"
   - Authorize Railway

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Select your repository
   - Click "Deploy"

3. **Configure Variables** (if needed):
   - In Railway dashboard: Click "Variables"
   - Add any custom environment variables
   - Changes apply automatically

4. **Access Your Addon**:
   - Railway provides a URL (e.g., `https://app-production.up.railway.app`)
   - Manifest URL: `https://your-railway-url.up.railway.app/manifest.json`

### Railway Features

- Automatic HTTPS
- Automatic restarts on crashes
- Usage-based free tier
- Easy rollback to previous deployments

---

## Render

Render offers free web services with GitHub integration.

### Prerequisites

- GitHub account
- Render account (free tier available)

### Deployment Steps

1. **Visit Render**:
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**:
   - Click "New" → "Web Service"
   - Connect your repository
   - Click "Connect"

3. **Configure Service**:
   - **Name**: `moviebox-addon`
   - **Environment**: `Node`
   - **Build Command**: `pnpm install && pnpm build`
   - **Start Command**: `pnpm start`
   - Click "Create Web Service"

4. **Access Your Addon**:
   - Render provides a URL (e.g., `https://moviebox-addon.onrender.com`)
   - Manifest URL: `https://moviebox-addon.onrender.com/manifest.json`

### Render Features

- Free tier with automatic sleep after 15 minutes inactivity
- Paid tier for production use
- Easy environment variable management

---

## Self-Hosted VPS

Deploy on your own server (AWS EC2, DigitalOcean, Linode, etc).

### Prerequisites

- Linux VPS (Ubuntu 20.04+)
- SSH access to server
- Domain name (optional)

### Deployment Steps

1. **Connect to Server**:
```bash
ssh root@your.server.ip
```

2. **Install Dependencies**:
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js and npm
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install Git
apt install -y git
```

3. **Clone Repository**:
```bash
cd /var/www
git clone https://github.com/YOUR_USERNAME/moviebox-addon.git
cd moviebox-addon
```

4. **Install and Build**:
```bash
pnpm install
pnpm build
```

5. **Setup PM2 (Process Manager)**:
```bash
pnpm add -g pm2
pm2 start "pnpm start" --name moviebox-addon
pm2 startup
pm2 save
```

6. **Setup Nginx (Reverse Proxy)**:
```bash
apt install -y nginx

# Create Nginx config
cat > /etc/nginx/sites-available/moviebox <<EOF
server {
    listen 80;
    server_name your.domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/moviebox /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

7. **Setup SSL with Let's Encrypt** (optional):
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your.domain.com
```

8. **Access Your Addon**:
   - Manifest URL: `https://your.domain.com/manifest.json`

### Maintenance

**Update addon**:
```bash
cd /var/www/moviebox-addon
git pull
pnpm install
pnpm build
pm2 restart moviebox-addon
```

**View logs**:
```bash
pm2 logs moviebox-addon
```

---

## Cloudflare Tunnel

Use Cloudflare Tunnel to expose local server without opening ports.

### Prerequisites

- Local server running addon
- Cloudflare account (free)
- Domain on Cloudflare

### Setup Steps

1. **Install Cloudflare Tunnel**:
```bash
# On your local machine/server
curl -L --output cloudflared.tgz https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.tgz
tar -xzf cloudflared.tgz
sudo mv cloudflared /usr/local/bin/
```

2. **Authenticate**:
```bash
cloudflared tunnel login
```

3. **Create Tunnel**:
```bash
cloudflared tunnel create moviebox-addon
```

4. **Add Route**:
```bash
cloudflared tunnel route dns moviebox-addon your.domain.com
```

5. **Start Tunnel**:
```bash
cloudflared tunnel run moviebox-addon \
  --url http://localhost:3000
```

6. **Access Your Addon**:
   - Manifest URL: `https://moviebox-addon.your.domain.com/manifest.json`

### Systemd Service (Optional)

Create `/etc/systemd/system/cloudflared.service`:
```ini
[Unit]
Description=Cloudflare Tunnel
After=network.target

[Service]
Type=simple
User=nobody
ExecStart=/usr/local/bin/cloudflared tunnel run moviebox-addon --url http://localhost:3000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
systemctl enable cloudflared
systemctl start cloudflared
```

---

## Fly.io

Fly.io offers easy deployment with automatic scaling.

### Prerequisites

- GitHub account
- Fly.io account (free tier available)
- Fly CLI installed

### Installation

```bash
curl -L https://fly.io/install.sh | sh
```

### Deployment Steps

1. **Initialize Fly App**:
```bash
flyctl launch
```

2. **Follow Prompts**:
   - **App name**: `moviebox-addon`
   - **Region**: Select closest to you
   - **Postgres DB**: No
   - **Redis**: No

3. **Deploy**:
```bash
flyctl deploy
```

4. **View Status**:
```bash
flyctl status
```

5. **Access Your Addon**:
   - Manifest URL: `https://moviebox-addon.fly.dev/manifest.json`

### Scaling

```bash
# View current scale
flyctl scale count

# Scale to 2 instances
flyctl scale count 2

# View metrics
flyctl status -v
```

---

## Monitoring and Maintenance

### Health Checks

```bash
# Check addon health
curl https://your.domain.com/api/admin/health

# Check cache stats
curl https://your.domain.com/api/admin/cache?action=stats
```

### Log Monitoring

- Vercel: Dashboard logs
- Railway: Railway dashboard
- Render: Render dashboard
- VPS: `pm2 logs` or `/var/log/syslog`
- Fly.io: `flyctl logs`

### Update Process

1. Pull latest changes:
```bash
git pull origin main
```

2. Rebuild:
```bash
pnpm build
```

3. Restart (varies by platform):
   - Vercel: Automatic
   - Railway: Automatic
   - Render: Automatic
   - VPS: `pm2 restart moviebox-addon`
   - Fly.io: `flyctl deploy`

### Troubleshooting

**Addon not responding**:
1. Check health endpoint: `/api/admin/health`
2. Review logs
3. Verify MovieBox API is accessible
4. Restart application

**Slow performance**:
1. Check cache stats: `/api/admin/cache?action=stats`
2. Monitor API response times
3. Clear cache if needed: `/api/admin/cache?action=clear`

**Memory issues**:
1. Monitor cache size
2. Reduce `CACHE_MAX_ENTRIES` if needed
3. Clear expired entries regularly

---

## Cost Comparison

| Platform | Free Tier | Paid Starting | Notes |
|----------|-----------|---------------|-------|
| Vercel | Yes | $20/month | Recommended for most users |
| Railway | Yes ($5/month) | Pay as you go | Good for low traffic |
| Render | Yes (sleeps) | $7/month | Good for hobby projects |
| Fly.io | Yes | Pay as you go | Good for production |
| Self-Hosted | N/A | $5-10/month | Most control |
| Cloudflare Tunnel | Yes | Included | Works with existing domain |

---

## Choosing a Platform

**For Production**: Vercel or Fly.io
**For Testing**: Render or Railway
**For Maximum Control**: Self-Hosted VPS
**For Local Access**: Cloudflare Tunnel

---

## Support

- Check deployment logs
- Review `/api/admin/health` endpoint
- Verify MovieBox API accessibility
- Test with `/api/admin/search` endpoint
