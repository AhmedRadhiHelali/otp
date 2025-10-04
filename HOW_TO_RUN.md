# How to Run the OTP Microservice Project

This guide will walk you through running the complete OTP Microservice project from start to finish.

## 📋 Prerequisites

Before you begin, make sure you have the following installed on your system:

### Required Software
- **Docker Desktop** - Download from [docker.com](https://www.docker.com/products/docker-desktop)
- **Docker Compose** - Usually comes with Docker Desktop
- **Git** - Download from [git-scm.com](https://git-scm.com/)

### Optional (for local development)
- **Node.js 18+** - Download from [nodejs.org](https://nodejs.org/)
- **Python 3.11+** - Download from [python.org](https://python.org/)

## 🚀 Quick Start (Recommended)

The easiest way to run the project is using the provided startup scripts:

### Windows Users
1. **Open Command Prompt or PowerShell**
2. **Navigate to the project directory**
   ```cmd
   cd C:\Users\Ahmed\Desktop\OTP
   ```
3. **Run the startup script**
   ```cmd
   start.bat
   ```

### Linux/macOS Users
1. **Open Terminal**
2. **Navigate to the project directory**
   ```bash
   cd /path/to/OTP
   ```
3. **Make the script executable and run it**
   ```bash
   chmod +x start.sh
   ./start.sh
   ```

The startup script will:
- Check if Docker is running
- Create necessary directories
- Pull Docker images
- Build and start all services
- Check service health
- Display access URLs

## 🔧 Manual Setup (Step by Step)

If you prefer to set up the project manually or if the startup script doesn't work:

### Step 1: Verify Docker Installation

**Check if Docker is running:**
```bash
docker --version
docker-compose --version
```

If you get version numbers, Docker is installed correctly.

**Start Docker Desktop:**
- Windows: Open Docker Desktop from Start menu
- macOS: Open Docker Desktop from Applications
- Linux: Start Docker service with `sudo systemctl start docker`

### Step 2: Clone or Navigate to Project

If you haven't already, navigate to your project directory:
```bash
cd C:\Users\Ahmed\Desktop\OTP
```

### Step 3: Create Environment File

Create a `.env` file from the template:
```bash
# Windows
copy env.example .env

# Linux/macOS
cp env.example .env
```

**Edit the `.env` file** with your preferred settings:
```bash
# Database Configuration
DATABASE_URL=postgresql://otp_user:otp_password@db:5432/otp_microservice

# Security (IMPORTANT: Change this in production!)
SECRET_KEY=your-super-secret-key-change-in-production-min-32-chars

# Application URLs
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Step 4: Start the Services

**Build and start all services:**
```bash
docker-compose up --build -d
```

The `-d` flag runs services in the background (detached mode).

**What this command does:**
- Downloads PostgreSQL database image
- Builds the backend (FastAPI) container
- Builds the frontend (Next.js) container
- Creates a network for services to communicate
- Starts all services in the correct order

### Step 5: Wait for Services to Start

Wait about 2-3 minutes for all services to fully start. You can monitor the progress:

**View logs:**
```bash
docker-compose logs -f
```

**Check service status:**
```bash
docker-compose ps
```

You should see all services with "Up" status.

### Step 6: Verify Everything is Working

**Check backend health:**
```bash
curl http://localhost:8000/health
```
Expected response: `{"status":"healthy",...}`

**Check frontend:**
Open your browser and go to: http://localhost:3000

**Check API documentation:**
Open your browser and go to: http://localhost:8000/docs

## 🌐 Accessing the Application

Once everything is running, you can access:

### Web Interface
- **Frontend**: http://localhost:3000
  - Beautiful web interface for managing OTP secrets
  - User registration and login
  - Dashboard with statistics

### API Interface
- **Backend API**: http://localhost:8000
  - REST API endpoints
  - JSON responses
  - Authentication required for most endpoints

### Documentation
- **API Docs**: http://localhost:8000/docs
  - Interactive Swagger documentation
  - Test API endpoints directly
  - View request/response schemas

## 👤 First Time Setup

### 1. Create Your Account

1. Go to http://localhost:3000
2. Click "Get Started" or "Sign Up"
3. Fill in the registration form:
   - Email: your-email@example.com
   - Username: your-username
   - Password: your-secure-password
4. Click "Create account"

### 2. Login to Dashboard

1. After registration, you'll be automatically logged in
2. You'll see the dashboard with an overview
3. If you need to login again, go to http://localhost:3000/auth/login

### 3. Create Your First OTP Secret

1. Click "Manage Secrets" or go to http://localhost:3000/dashboard/secrets
2. Click "Create Secret" or "Add New Secret"
3. Fill in the form:
   - Name: My Google Account (or any name you prefer)
   - Type: TOTP (recommended for most apps)
   - Algorithm: SHA1 (default)
   - Digits: 6 (standard)
   - Period: 30 seconds (standard)
4. Click "Create Secret"
5. You'll see a QR code - scan it with your authenticator app (Google Authenticator, Authy, etc.)

### 4. Test OTP Generation

1. In the secrets list, find your newly created secret
2. Click "Generate OTP" or use the API
3. You'll see a 6-digit code that matches what's in your authenticator app

## 🛠️ Development Mode

If you want to develop or modify the code:

### Backend Development

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # Linux/macOS
   python -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the backend:**
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### Frontend Development

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the frontend:**
   ```bash
   npm run dev
   ```

### Development with Docker

For development with hot reload:

```bash
# Start only the database
docker-compose up db -d

# Run backend locally (with database)
cd backend
uvicorn main:app --reload --port 8000

# Run frontend locally
cd frontend
npm run dev
```

## 🔍 Troubleshooting

### Common Issues and Solutions

#### 1. Docker is not running
**Error**: `Cannot connect to the Docker daemon`

**Solution**: 
- Start Docker Desktop
- Wait for it to fully start (green icon in system tray)
- Try the command again

#### 2. Port already in use
**Error**: `Port 3000 is already in use` or `Port 8000 is already in use`

**Solution**:
```bash
# Find what's using the port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Linux/macOS

# Stop the conflicting service or change ports in docker-compose.yml
```

#### 3. Database connection failed
**Error**: `Database connection failed`

**Solution**:
```bash
# Check if database container is running
docker-compose ps

# Restart the database
docker-compose restart db

# Check database logs
docker-compose logs db
```

#### 4. Frontend not loading
**Error**: White screen or "This site can't be reached"

**Solution**:
```bash
# Check if frontend container is running
docker-compose ps

# Restart frontend
docker-compose restart frontend

# Check frontend logs
docker-compose logs frontend
```

#### 5. Backend API not responding
**Error**: API calls return errors or timeouts

**Solution**:
```bash
# Check backend health
curl http://localhost:8000/health

# Restart backend
docker-compose restart backend

# Check backend logs
docker-compose logs backend
```

### Reset Everything

If you want to start fresh:

```bash
# Stop all services
docker-compose down

# Remove all containers and volumes
docker-compose down -v

# Remove all images (optional)
docker-compose down --rmi all

# Start again
docker-compose up --build -d
```

## 📊 Monitoring and Logs

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Check Service Status
```bash
docker-compose ps
```

### Resource Usage
```bash
docker stats
```

## 🔧 Useful Commands

### Docker Commands
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart services
docker-compose restart

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Rebuild and start
docker-compose up --build -d

# Execute command in container
docker-compose exec backend bash
docker-compose exec frontend sh
```

### Database Commands
```bash
# Connect to database
docker-compose exec db psql -U otp_user -d otp_microservice

# Run migrations
docker-compose exec backend alembic upgrade head

# Create new migration
docker-compose exec backend alembic revision --autogenerate -m "Description"
```

## 🚀 Next Steps

Once you have the project running:

1. **Explore the API**: Visit http://localhost:8000/docs
2. **Test OTP Generation**: Create secrets and generate codes
3. **Check the Dashboard**: Use the web interface at http://localhost:3000
4. **Read the Documentation**: Check README.md and DEPLOYMENT.md
5. **Deploy to Cloud**: Follow DEPLOYMENT.md for cloud deployment

## 📞 Getting Help

If you encounter issues:

1. **Check the logs**: `docker-compose logs -f`
2. **Verify Docker is running**: `docker --version`
3. **Check service status**: `docker-compose ps`
4. **Restart services**: `docker-compose restart`
5. **Read the documentation**: Check README.md and DEPLOYMENT.md

## 🎉 Success!

If everything is working correctly, you should see:

- ✅ Frontend accessible at http://localhost:3000
- ✅ Backend API accessible at http://localhost:8000
- ✅ API documentation at http://localhost:8000/docs
- ✅ Database running and connected
- ✅ All services healthy in `docker-compose ps`

Congratulations! Your OTP Microservice is now running successfully! 🚀
