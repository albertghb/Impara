# 🚀 IMPARA NEWS - Complete News Platform

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-green.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0+-purple.svg)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A complete, production-ready news platform with a beautiful admin dashboard and robust backend API. Built with modern technologies and best practices.

## ✨ Features

### 🎨 Admin Dashboard
- **Modern UI**: Glassmorphism design with smooth animations
- **Responsive**: Works perfectly on desktop, tablet, and mobile
- **Content Management**: Create, edit, and publish articles
- **Breaking News**: Manage urgent news updates
- **User Management**: Role-based access control (Admin/Editor/Author)
- **Analytics**: Dashboard with insights and statistics
- **File Upload**: Image management with optimization
- **Settings**: Dynamic system configuration

### 📡 Backend API
- **RESTful API**: Complete CRUD operations for all resources
- **Authentication**: JWT-based auth with secure sessions
- **Database**: Prisma ORM with SQLite (production-ready for PostgreSQL)
- **Security**: Rate limiting, CORS, input validation, XSS protection
- **File Management**: Image upload with Sharp processing
- **Analytics**: Event tracking and performance monitoring
- **Documentation**: Auto-generated API documentation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+

### Option 1: Automated Setup (Recommended)
```bash
# Clone the repository
git clone <your-repo-url>
cd impara-news

# Run complete setup
setup-complete.bat

# Start development servers
start-dev.bat
```

### Option 2: Manual Setup
```bash
# Install root dependencies
npm install

# Setup and start all services
npm run setup
npm run dev
```

### Option 3: Docker Setup
```bash
# Start with Docker Compose
docker-compose up -d

# Or build and run individually
docker-compose build
docker-compose up
```

## 🌐 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| **Admin Dashboard** | http://localhost:5173 | Main admin interface |
| **Backend API** | http://localhost:1120/api | REST API endpoints |
| **Health Check** | http://localhost:1120/health | Server status |

## 🔐 Default Credentials

```
Email: admin@imparanews.com
Password: admin123
```

**⚠️ Important**: Change these credentials immediately after first login!

## 📁 Project Structure

```
IMPARA/
├── 📋 PROJECT FILES
│   ├── package.json              # Root package configuration
│   ├── docker-compose.yml        # Docker orchestration
│   ├── .gitignore                # Git ignore rules
│   └── README.md                 # This file
│
├── 🚀 SETUP & DEPLOYMENT
│   ├── setup-complete.bat        # Complete setup automation
│   ├── start-dev.bat            # Development startup
│   ├── build-production.bat     # Production build
│   ├── check-integration.js     # Health check script
│   ├── README-INTEGRATION.md    # Integration guide
│   ├── DEPLOYMENT.md            # Production deployment
│   └── INTEGRATION-COMPLETE.md  # Integration summary
│
├── 📡 BACKEND (Express.js + TypeScript + Prisma)
│   ├── src/
│   │   ├── routes/              # API endpoints
│   │   ├── middleware/          # Auth, validation, errors
│   │   └── server.ts           # Main server file
│   ├── prisma/                 # Database schema & migrations
│   ├── uploads/                # File upload directory
│   ├── Dockerfile              # Docker configuration
│   ├── ecosystem.config.js     # PM2 configuration
│   └── package.json           # Backend dependencies
│
├── 🎨 ADMIN (React + TypeScript + Tailwind)
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/             # Page components
│   │   ├── contexts/          # React contexts
│   │   └── lib/              # API client & utilities
│   ├── Dockerfile            # Docker configuration
│   ├── nginx.conf           # Nginx configuration
│   └── package.json        # Frontend dependencies
│
└── 📰 HAPPY-NEWS-MAKER (Main Website)
    └── [Your existing news website]
```

## 🛠️ Development

### Available Scripts

```bash
# Root level commands
npm run setup          # Setup all services
npm run dev            # Start all services in development
npm run build          # Build all services for production
npm run test           # Run all tests
npm run lint           # Lint all code
npm run clean          # Clean all build artifacts
npm run health-check   # Check system health

# Backend specific
cd backend
npm run dev            # Start backend in development
npm run build          # Build backend for production
npm run start          # Start production backend
npm run migrate        # Run database migrations
npm run seed           # Seed database with sample data

# Admin specific
cd admin
npm run dev            # Start admin in development
npm run build          # Build admin for production
npm run preview        # Preview production build
```

### Making Changes

1. **Backend Changes**: Edit files in `backend/src/`, auto-reload with nodemon
2. **Frontend Changes**: Edit files in `admin/src/`, hot reload with Vite
3. **Database Changes**: Edit `backend/prisma/schema.prisma`, run migrations

## 🔌 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout  
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password

### Content Management
- `GET /api/articles` - List articles
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article
- `GET /api/breaking-news` - List breaking news
- `POST /api/breaking-news` - Create breaking news

### User Management (Admin only)
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### File Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images
- `DELETE /api/upload/image` - Delete image

### Analytics & Settings
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/settings` - Get all settings
- `PUT /api/settings/:key` - Update setting

## 🔒 Security Features

- ✅ **JWT Authentication** with secure session management
- ✅ **Password Hashing** using bcrypt (12 rounds)
- ✅ **Role-based Access Control** (Admin/Editor/Author)
- ✅ **CORS Protection** with specific origin allowlist
- ✅ **Rate Limiting** to prevent API abuse
- ✅ **Input Validation** on all endpoints
- ✅ **File Upload Security** with type and size validation
- ✅ **XSS Protection** with helmet middleware
- ✅ **SQL Injection Protection** with Prisma ORM

## 🚀 Deployment

### Production Deployment Options

1. **Traditional VPS/Server**: See [DEPLOYMENT.md](DEPLOYMENT.md)
2. **Docker**: Use provided Docker configurations
3. **Cloud Platforms**: Vercel, Railway, Heroku support included

### Environment Variables

Create `.env` files based on `.env.example` templates:

**Backend (.env)**
```env
NODE_ENV=production
PORT=1120
DATABASE_URL="your-database-url"
JWT_SECRET="your-secure-jwt-secret"
CORS_ORIGINS="https://your-domain.com"
```

**Admin (.env)**
```env
VITE_API_URL=https://api.your-domain.com/api
NODE_ENV=production
```

## 📊 Monitoring & Health Checks

### Health Check Endpoints
- Backend: `GET /health`
- Admin: `GET /health` (via nginx)

### Monitoring Tools
- PM2 for process management
- Built-in analytics dashboard
- Custom health check script: `npm run health-check`

## 🧪 Testing

```bash
# Run all tests
npm test

# Run backend tests
cd backend && npm test

# Run admin tests  
cd admin && npm test

# Integration health check
node check-integration.js
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Troubleshooting

### Common Issues

**Port conflicts**: Ensure ports 1120 and 5173 are available
**Database issues**: Run `npx prisma migrate dev` in backend/
**Authentication errors**: Check JWT_SECRET and clear browser localStorage
**CORS errors**: Verify CORS_ORIGINS includes your frontend URL

### Getting Help

1. Check [INTEGRATION-COMPLETE.md](INTEGRATION-COMPLETE.md) for setup issues
2. Review [DEPLOYMENT.md](DEPLOYMENT.md) for production problems
3. Run `node check-integration.js` for system diagnostics
4. Check logs in `backend/logs/` directory

## 🎉 Acknowledgments

- Built with ❤️ for the IMPARA NEWS team
- Powered by modern web technologies
- Designed for scalability and maintainability

---

**🚀 Ready to launch your news platform? Get started with `setup-complete.bat`!**
