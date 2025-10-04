@echo off
REM OTP Microservice Startup Script for Windows
REM This script sets up and starts the OTP microservice in development mode

echo 🚀 Starting OTP Microservice...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker and try again.
    exit /b 1
)

REM Check if Docker Compose is available
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose and try again.
    exit /b 1
)

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please update the .env file with your configuration before running in production.
)

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist logs mkdir logs
if not exist data mkdir data

REM Pull latest images
echo 📥 Pulling latest Docker images...
docker-compose pull

REM Build and start services
echo 🔨 Building and starting services...
docker-compose up --build -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check service health
echo 🔍 Checking service health...

REM Check backend
curl -f http://localhost:8000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is healthy
) else (
    echo ❌ Backend health check failed
    docker-compose logs backend
)

REM Check frontend
curl -f http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend is healthy
) else (
    echo ❌ Frontend health check failed
    docker-compose logs frontend
)

REM Check database
docker-compose exec -T db pg_isready -U otp_user -d otp_microservice >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Database is healthy
) else (
    echo ❌ Database health check failed
    docker-compose logs db
)

echo.
echo 🎉 OTP Microservice is now running!
echo.
echo 📊 Service URLs:
echo    Frontend:  http://localhost:3000
echo    Backend:   http://localhost:8000
echo    API Docs:  http://localhost:8000/docs
echo    Database:  localhost:5432
echo.
echo 🔧 Management Commands:
echo    View logs:    docker-compose logs -f
echo    Stop:         docker-compose down
echo    Restart:      docker-compose restart
echo    Update:       docker-compose pull ^&^& docker-compose up -d
echo.
echo 📚 Next Steps:
echo    1. Visit http://localhost:3000 to access the web interface
echo    2. Register a new account or use existing credentials
echo    3. Create your first OTP secret
echo    4. Check the API documentation at http://localhost:8000/docs
echo.
echo Happy coding! 🚀

pause

