# IMPARA NEWS - Complete Integration Guide

## 🚀 Quick Start

### Automated Setup (Recommended)
```bash
# Run the complete setup script
setup-complete.bat

# Start development servers
start-dev.bat
```

### Manual Setup
```bash
# Backend setup
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed

# Admin setup
cd ../admin
npm install

# Start development
cd ../backend && npm run dev
cd ../admin && npm run dev
```

## 📋 System Overview

### Backend (Express.js + TypeScript + Prisma)
- **Port**: 1120
- **API Base**: http://localhost:1120/api
- **Database**: SQLite (dev.db)
- **Authentication**: JWT with sessions

### Admin Dashboard (React + TypeScript + Vite)
- **Port**: 5173
- **URL**: http://localhost:5173
- **Framework**: React 18 + TypeScript + Tailwind CSS

## 🔐 Default Credentials
- **Email**: admin@imparanews.com
- **Password**: admin123

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password

### Articles
- `GET /api/articles` - List articles
- `POST /api/articles` - Create article
- `GET /api/articles/:id` - Get article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article

### Breaking News
- `GET /api/breaking-news` - List breaking news
- `POST /api/breaking-news` - Create breaking news
- `PUT /api/breaking-news/:id` - Update breaking news
- `DELETE /api/breaking-news/:id` - Delete breaking news

### Users
- `GET /api/users` - List users (Admin only)
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

### File Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images
- `DELETE /api/upload/image` - Delete image

### Analytics
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/articles` - Article analytics
- `POST /api/analytics/track` - Track event

### Settings
- `GET /api/settings` - Get all settings
- `GET /api/settings/:key` - Get setting by key
- `PUT /api/settings/:key` - Update setting
- `DELETE /api/settings/:key` - Delete setting

## 🎨 Admin Dashboard Features

### Pages
- **Dashboard**: Analytics overview, quick stats
- **Articles**: Create, edit, manage articles
- **Breaking News**: Manage breaking news items
- **Users**: User management (Admin only)
- **Settings**: System configuration
- **Profile**: User profile management

### Components
- **Authentication**: Login/logout with JWT
- **Layout**: Sidebar navigation, header with user menu
- **Forms**: Article editor, user forms, settings
- **Tables**: Data tables with sorting, filtering
- **Modals**: Confirmation dialogs, forms
- **Toast**: Success/error notifications

## 🔧 Configuration

### Backend Environment (.env)
```env
NODE_ENV=development
PORT=1120
DATABASE_URL="file:./dev.db"
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
ADMIN_EMAIL=admin@imparanews.com
ADMIN_PASSWORD=admin123
```

### Admin Environment (.env)
```env
VITE_API_URL=http://localhost:1120/api
NODE_ENV=development
```

## 🗄️ Database Schema

### Users
- Authentication and user management
- Roles: ADMIN, EDITOR, AUTHOR
- Profile information and settings

### Articles
- Full article management
- Categories, tags, status
- Cover images and content
- Author relationships

### Breaking News
- Quick news updates
- Priority levels and categories
- Active/inactive status

### Sessions
- JWT session management
- Token expiration tracking

### Settings
- Dynamic configuration
- Key-value pairs with types

### Analytics
- Event tracking
- User behavior data

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with 12 rounds
- **Rate Limiting**: API request throttling
- **CORS Protection**: Cross-origin request security
- **Input Validation**: express-validator + Zod
- **Role-based Access**: Admin/Editor/Author permissions
- **Session Management**: Token expiration and refresh

## 🎯 Development Workflow

### Starting Development
1. Run `setup-complete.bat` (first time only)
2. Run `start-dev.bat` to start both servers
3. Open http://localhost:5173 for admin dashboard
4. Login with default credentials

### Making Changes
- Backend changes: Auto-reload with nodemon
- Frontend changes: Hot reload with Vite
- Database changes: Create migrations with Prisma

### Building for Production
1. Run `build-production.bat`
2. Deploy `backend/dist/` and `admin/dist/`
3. Configure production environment variables

## 📁 Project Structure

```
IMPARA/
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Auth, validation, errors
│   │   └── server.ts       # Main server file
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   ├── migrations/     # Database migrations
│   │   └── seed.js         # Database seeding
│   ├── uploads/            # File uploads directory
│   └── .env                # Backend configuration
├── admin/                  # React admin dashboard
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── lib/            # API client, utilities
│   │   └── App.tsx         # Main app component
│   └── .env                # Frontend configuration
├── setup-complete.bat      # Complete setup script
├── start-dev.bat          # Development startup
└── build-production.bat   # Production build
```

## 🚨 Troubleshooting

### Common Issues

**Port already in use**
- Backend: Change PORT in backend/.env
- Admin: Change port in admin/vite.config.ts

**Database connection issues**
- Run `npx prisma generate` in backend/
- Run `npx prisma migrate dev` in backend/

**Authentication errors**
- Check JWT_SECRET in backend/.env
- Verify API_URL in admin/.env
- Clear browser localStorage

**CORS errors**
- Update CORS_ORIGINS in backend/.env
- Ensure admin URL is included

### Reset Everything
```bash
# Reset database
cd backend
npx prisma migrate reset

# Clear node_modules
rm -rf node_modules
rm -rf ../admin/node_modules

# Reinstall
npm install
cd ../admin && npm install
```

## 🎉 Success!

Your IMPARA NEWS system is now fully integrated with:
- ✅ Backend API running on port 1120
- ✅ Admin dashboard running on port 5173
- ✅ Database with sample data
- ✅ Authentication system
- ✅ File upload functionality
- ✅ Complete CRUD operations
- ✅ Beautiful, responsive UI

Login at http://localhost:5173 with admin@imparanews.com / admin123 and start managing your news platform!
