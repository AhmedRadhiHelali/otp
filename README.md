# OTP Microservice

An open-source OTP (One-Time Password) microservice with REST API and Web GUI built with FastAPI, Next.js, and Docker.

## 🚀 Features

- **OTP Generation**: TOTP (Time-based) and HOTP (HMAC-based) OTP generation
- **REST API**: Complete API for OTP generation, validation, and user management
- **Web GUI**: Modern React/Next.js interface for managing users and OTP policies
- **Authentication**: JWT-based authentication for API and web interface
- **Database**: SQLite (dev) and PostgreSQL (production) support
- **Containerized**: Docker containers with Docker Compose orchestration
- **Cloud Ready**: Deploy to Railway, Render, Fly.io, or Oracle Cloud

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (FastAPI)     │◄──►│   (SQLite/PG)   │
│   Port: 3000    │    │   Port: 8000    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

- **Backend**: Python FastAPI + pyotp + SQLAlchemy + JWT
- **Frontend**: Next.js + React + TailwindCSS
- **Database**: SQLite (development) / PostgreSQL (production)
- **Containers**: Docker + Docker Compose
- **Deployment**: Railway/Render/Fly.io ready

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd otp-microservice
   ```

2. **Quick Start (Recommended)**
   
   **Windows:**
   ```bash
   start.bat
   ```
   
   **Linux/macOS:**
   ```bash
   chmod +x start.sh
   ./start.sh
   ```

3. **Manual Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

4. **Access the applications**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Local Development

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 📚 API Documentation

### Authentication Endpoints

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token
- `POST /auth/refresh` - Refresh JWT token

### OTP Endpoints

- `POST /otp/generate` - Generate OTP for a user
- `POST /otp/validate` - Validate an OTP
- `GET /otp/secrets` - Get user's OTP secrets
- `POST /otp/secrets` - Add new OTP secret

### User Management

- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update user profile
- `GET /users` - List users (admin only)

## 🔧 Configuration

Environment variables:

- `DATABASE_URL` - Database connection string
- `SECRET_KEY` - JWT secret key
- `ALGORITHM` - JWT algorithm (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES` - Token expiration time

## 🚀 Deployment

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Railway will automatically detect the `docker-compose.yml`
3. Set environment variables in Railway dashboard
4. Deploy!

### Render Deployment

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Use Docker for deployment
4. Set environment variables

### Fly.io Deployment

1. Install flyctl
2. Run `fly launch` in project root
3. Configure `fly.toml` for multi-container setup
4. Deploy with `fly deploy`

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

- Create an issue for bugs or feature requests
- Check the documentation in `/docs`
- Join our community discussions

---

Built with ❤️ by the OTP Microservice team
