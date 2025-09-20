# IMPARA NEWS - Production Deployment Guide

## 🚀 Production Deployment Options

### Option 1: Traditional VPS/Server Deployment

#### Prerequisites
- Node.js 18+ installed
- PM2 for process management
- Nginx for reverse proxy
- SSL certificate (Let's Encrypt recommended)

#### Step 1: Server Setup
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
npm install -g pm2

# Install Nginx
sudo apt update
sudo apt install nginx
```

#### Step 2: Deploy Backend
```bash
# Clone repository
git clone <your-repo-url>
cd impara-news

# Setup backend
cd backend
npm ci --only=production
npm run build

# Setup environment
cp .env.example .env.production
# Edit .env.production with production values

# Setup database for production
npx prisma generate
npx prisma migrate deploy
npm run seed

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

#### Step 3: Deploy Frontend
```bash
# Build admin dashboard
cd ../admin
npm ci
npm run build

# Copy built files to web server
sudo cp -r dist/* /var/www/impara-admin/
```

#### Step 4: Nginx Configuration
```nginx
# /etc/nginx/sites-available/impara-news
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/private.key;

    # Admin Dashboard
    location / {
        root /var/www/impara-admin;
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api {
        proxy_pass http://localhost:1120;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads
    location /uploads {
        proxy_pass http://localhost:1120;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Option 2: Docker Deployment

#### Create Dockerfile for Backend
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# Expose port
EXPOSE 1120

# Start application
CMD ["npm", "start"]
```

#### Create Dockerfile for Admin
```dockerfile
# admin/Dockerfile
FROM node:18-alpine as builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "1120:1120"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:./data/prod.db
      - JWT_SECRET=${JWT_SECRET}
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
    restart: unless-stopped

  admin:
    build: ./admin
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - admin
      - backend
    restart: unless-stopped
```

### Option 3: Cloud Platform Deployment

#### Vercel (Frontend Only)
```json
// vercel.json
{
  "builds": [
    {
      "src": "admin/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/admin/$1"
    }
  ]
}
```

#### Railway (Full Stack)
```toml
# railway.toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "npm start"
healthcheckPath = "/health"
healthcheckTimeout = 300
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

#### Heroku
```json
// package.json (root)
{
  "scripts": {
    "heroku-postbuild": "cd backend && npm install && npm run build && cd ../admin && npm install && npm run build"
  },
  "engines": {
    "node": "18.x"
  }
}
```

## 🔧 Production Configuration

### Environment Variables

#### Backend (.env.production)
```env
NODE_ENV=production
PORT=1120
DATABASE_URL="postgresql://user:password@host:port/database"
JWT_SECRET="your-super-secure-jwt-secret-key-here"
CORS_ORIGINS="https://your-domain.com,https://admin.your-domain.com"
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=secure-admin-password
```

#### Admin (.env.production)
```env
VITE_API_URL=https://api.your-domain.com/api
NODE_ENV=production
```

### Database Migration
```bash
# For PostgreSQL in production
DATABASE_URL="postgresql://user:password@host:port/database" npx prisma migrate deploy
DATABASE_URL="postgresql://user:password@host:port/database" npm run seed
```

### SSL Certificate Setup
```bash
# Using Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d admin.your-domain.com
```

## 📊 Monitoring & Maintenance

### PM2 Process Management
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs impara-backend

# Restart application
pm2 restart impara-backend

# Update application
git pull
cd backend && npm run build
pm2 restart impara-backend
```

### Database Backup
```bash
# SQLite backup
cp backend/prisma/prod.db backup/prod-$(date +%Y%m%d).db

# PostgreSQL backup
pg_dump $DATABASE_URL > backup/backup-$(date +%Y%m%d).sql
```

### Log Rotation
```bash
# Setup logrotate
sudo nano /etc/logrotate.d/impara-news

# Content:
/var/log/impara-news/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reload impara-backend
    endscript
}
```

## 🔒 Security Checklist

- [ ] Change default admin password
- [ ] Use strong JWT secret
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable firewall (UFW)
- [ ] Regular security updates
- [ ] Database backups
- [ ] Monitor logs for suspicious activity
- [ ] Use environment variables for secrets

## 🚨 Troubleshooting

### Common Issues

**Database Connection**
```bash
# Check database connectivity
npx prisma studio
```

**Permission Issues**
```bash
# Fix file permissions
sudo chown -R www-data:www-data /var/www/impara-admin
sudo chmod -R 755 /var/www/impara-admin
```

**Memory Issues**
```bash
# Increase Node.js memory limit
node --max-old-space-size=4096 dist/server.js
```

**SSL Certificate Renewal**
```bash
# Auto-renew Let's Encrypt certificates
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 📈 Performance Optimization

### Backend Optimization
- Enable gzip compression
- Use Redis for session storage
- Implement database connection pooling
- Add response caching
- Optimize database queries

### Frontend Optimization
- Enable CDN for static assets
- Implement service worker for caching
- Optimize images and assets
- Use code splitting
- Enable browser caching

## 🎉 Deployment Complete!

Your IMPARA NEWS system is now running in production with:
- ✅ Secure HTTPS connection
- ✅ Process management with PM2
- ✅ Reverse proxy with Nginx
- ✅ Database migrations applied
- ✅ SSL certificates configured
- ✅ Monitoring and logging setup

Access your admin dashboard at https://your-domain.com and start managing your news platform!
