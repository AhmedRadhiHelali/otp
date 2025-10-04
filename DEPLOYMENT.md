# Deployment Guide

This guide covers deploying the OTP Microservice to various cloud platforms.

## 🚀 Quick Deploy Options

### Railway (Recommended)

Railway provides the easiest deployment experience with automatic builds and deployments.

1. **Connect your repository**
   - Go to [Railway.app](https://railway.app)
   - Connect your GitHub repository
   - Railway will automatically detect the `railway.toml` configuration

2. **Add PostgreSQL database**
   - Add a PostgreSQL service to your project
   - Railway will automatically set the `DATABASE_URL` environment variable

3. **Set environment variables**
   ```bash
   SECRET_KEY=your-super-secret-key-min-32-chars
   ALLOWED_ORIGINS=https://your-app.railway.app
   ```

4. **Deploy**
   - Railway will automatically build and deploy your application
   - Your app will be available at `https://your-app.railway.app`

### Render

Render provides free hosting with automatic deployments.

1. **Create a new Web Service**
   - Go to [Render.com](https://render.com)
   - Connect your GitHub repository
   - Select "Web Service"

2. **Configure the service**
   - Build Command: `docker build -f backend/Dockerfile -t backend ./backend`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

3. **Add environment variables**
   ```bash
   DATABASE_URL=postgresql://user:pass@host:port/db
   SECRET_KEY=your-super-secret-key-min-32-chars
   ALLOWED_ORIGINS=https://your-app.onrender.com
   ```

4. **Add PostgreSQL database**
   - Create a PostgreSQL database service
   - Update the `DATABASE_URL` environment variable

### Fly.io

Fly.io provides global deployment with edge computing.

1. **Install Fly CLI**
   ```bash
   # macOS
   brew install flyctl
   
   # Windows
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   
   # Linux
   curl -L https://fly.io/install.sh | sh
   ```

2. **Login and initialize**
   ```bash
   fly auth login
   fly launch
   ```

3. **Deploy**
   ```bash
   fly deploy
   ```

### Oracle Cloud (Free Tier)

Oracle Cloud provides a free tier with ARM-based VMs.

1. **Create a VM instance**
   - Go to Oracle Cloud Console
   - Create a new VM instance (ARM-based for free tier)
   - Use Ubuntu 20.04 or 22.04

2. **SSH into the instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-vm-ip
   ```

3. **Install dependencies**
   ```bash
   sudo apt update
   sudo apt install docker.io docker-compose git
   sudo usermod -aG docker ubuntu
   ```

4. **Clone and deploy**
   ```bash
   git clone your-repository
   cd otp-microservice
   docker-compose up -d
   ```

## 🔧 Environment Configuration

### Required Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Security
SECRET_KEY=your-super-secret-key-min-32-characters
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
ALLOWED_ORIGINS=https://your-frontend-domain.com

# Application
APP_NAME=OTP Microservice
DEBUG=false
LOG_LEVEL=INFO
```

### Optional Environment Variables

```bash
# Redis (for caching)
REDIS_URL=redis://host:port

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@your-domain.com

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
```

## 🐳 Docker Deployment

### Production Docker Compose

Create a `docker-compose.prod.yml` file:

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@db:5432/${DB_NAME}
      SECRET_KEY: ${SECRET_KEY}
      ALLOWED_ORIGINS: ${ALLOWED_ORIGINS}
    depends_on:
      - db
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    environment:
      NEXT_PUBLIC_API_URL: ${API_URL}
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

### Deploy with Docker Compose

```bash
# Create production environment file
cp env.example .env.prod
# Edit .env.prod with your production values

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps
```

## 🔒 SSL/TLS Configuration

### Let's Encrypt with Certbot

1. **Install Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   ```

2. **Obtain certificate**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

3. **Auto-renewal**
   ```bash
   sudo crontab -e
   # Add: 0 12 * * * /usr/bin/certbot renew --quiet
   ```

### Nginx Configuration

Create `nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8000;
    }
    
    upstream frontend {
        server frontend:3000;
    }
    
    server {
        listen 80;
        server_name your-domain.com;
        
        location /api/ {
            proxy_pass http://backend/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

## 📊 Monitoring and Logging

### Health Checks

The application includes built-in health checks:

- Backend: `GET /health`
- Frontend: `GET /` (returns 200 OK)
- Database: PostgreSQL connection check

### Logging

Logs are available via Docker:

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Monitoring with Prometheus (Optional)

Add Prometheus monitoring:

```yaml
# Add to docker-compose.yml
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

## 🔄 CI/CD Pipeline

The project includes GitHub Actions for automated deployment:

1. **Push to main branch** → Deploy to production
2. **Push to develop branch** → Deploy to staging
3. **Pull request** → Run tests and security scans

### Required GitHub Secrets

```bash
RAILWAY_TOKEN=your-railway-token
RAILWAY_PRODUCTION_SERVICE=your-production-service
RAILWAY_STAGING_SERVICE=your-staging-service
```

## 🚨 Troubleshooting

### Common Issues

1. **Database connection failed**
   - Check `DATABASE_URL` environment variable
   - Ensure database is running and accessible
   - Verify credentials

2. **CORS errors**
   - Update `ALLOWED_ORIGINS` environment variable
   - Ensure frontend URL is included

3. **Authentication issues**
   - Check `SECRET_KEY` is set and secure
   - Verify token expiration settings

4. **Build failures**
   - Check Docker logs: `docker-compose logs backend`
   - Verify all dependencies are installed
   - Check Python/Node.js versions

### Performance Optimization

1. **Enable Redis caching**
   ```bash
   REDIS_URL=redis://redis:6379
   ```

2. **Use CDN for static assets**
   - Configure CloudFlare or AWS CloudFront
   - Serve static files from CDN

3. **Database optimization**
   - Add database indexes
   - Use connection pooling
   - Monitor slow queries

## 📞 Support

- Create an issue on GitHub for bugs
- Check the documentation in `/docs`
- Join our community discussions

---

For more detailed deployment instructions, check the platform-specific documentation in the `/docs` directory.

