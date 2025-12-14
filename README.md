# 📚 Read-it - Book Reading & Publishing Platform

A full-stack mobile application built with React Native (frontend) and Node.js + Express (backend) following Clean Architecture principles.

## 🎯 Project Overview

Read-it is a comprehensive platform that connects readers with authors, featuring:
- User authentication (readers & authors)
- Book reading and publishing
- Genre-based recommendations
- Community features
- Gamification elements
- Payment processing
- Book search and discovery

## 🏗️ Tech Stack

### Frontend
- **React Native** - Cross-platform mobile development
- **TypeScript** - Type-safe code
- **React Navigation** - Screen navigation
- **AsyncStorage** - Local data persistence

### Backend
- **Node.js + Express** - Web framework
- **TypeScript** - Type-safe API
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Clean Architecture** - Maintainable code structure

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)
- pgAdmin4
- React Native development environment

### Setup in 5 Minutes

```bash
# 1. Database Setup
# - Open pgAdmin4
# - Create database: readit
# - Run db.sql script

# 2. Backend Setup
cd backend
npm install
# Update .env with your database password
npm run dev

# 3. Frontend Setup
cd frontend
npm install
npm install @react-native-async-storage/async-storage
npm start
```

**See [QUICK_START.md](./QUICK_START.md) for detailed instructions.**

## 📁 Project Structure

```
Read-it/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── modules/           # Feature modules
│   │   │   └── auth/          # Authentication module
│   │   │       ├── domain/            # Business logic & entities
│   │   │       ├── application/       # Use cases
│   │   │       ├── infrastructure/    # Database implementations
│   │   │       └── interface/         # Controllers & routes
│   │   └── shared/            # Shared utilities
│   ├── .env                   # Environment variables
│   └── package.json
├── frontend/                  # React Native mobile app
│   ├── src/
│   │   ├── Screens/          # UI screens
│   │   ├── services/         # API services
│   │   └── config/           # Configuration
│   └── package.json
├── db.sql                     # Database schema
└── README.md                  # This file
```

## ✨ Features Implemented

### Authentication Module ✅
- ✅ User signup (Reader & Author roles)
- ✅ User login with JWT
- ✅ Password change
- ✅ Genre preferences
- ✅ Profile management
- ✅ Protected routes

### Coming Soon
- 📚 Bookshelf management
- 💳 Payment processing
- 🔍 Book search
- 📝 Book summaries
- 🎮 Gamification
- 👥 Community features
- 📊 Analytics

## 🔌 API Endpoints

Base URL: `http://localhost:3000/api`

### Public Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/genres` - Get all genres

### Protected Endpoints (require JWT token)
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/genre-preferences` - Save genre preferences


## 🏛️ Architecture

This project follows **Clean Architecture** principles:

```
┌─────────────────────────────────────────┐
│  Interface Layer (Controllers/Routes)   │
├─────────────────────────────────────────┤
│  Application Layer (Use Cases)          │
├─────────────────────────────────────────┤
│  Domain Layer (Entities/Interfaces)     │
├─────────────────────────────────────────┤
│  Infrastructure Layer (DB/External)     │
└─────────────────────────────────────────┘
```

**Benefits:**
- 🔄 Easy to test and maintain
- 🔌 Swappable components
- 📈 Scalable architecture
- 🎯 Clear separation of concerns

## 🧪 Testing

### Test Backend API

**Using curl:**
```bash
# Health check
curl http://localhost:3000/health

# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"password123","role":"reader"}'
```

**Using Postman:**
Import: `backend/Read-it-API.postman_collection.json`

### Test Frontend Integration

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm start`
3. Test signup/login flow in the app

## 🗄️ Database Schema

### Tables
- **users** - User accounts (readers & authors)
- **genres** - Book genres (23 predefined)
- **user_genres** - User genre preferences

### Relationships
```
users (1) ──── (N) user_genres (N) ──── (1) genres
```

## 🔐 Security

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Protected API routes
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ CORS configuration

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev  # Starts with hot reload
```

### Frontend Development
```bash
cd frontend
npm start
# Then press 'a' for Android or 'i' for iOS
```

### Environment Variables

Create `backend/.env`:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=readit
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

## 📱 Running on Different Platforms

### Android Emulator
- Use: `http://10.0.2.2:3000/api`

### iOS Simulator
- Use: `http://localhost:3000/api`

### Physical Device
- Use: `http://YOUR_IP_ADDRESS:3000/api`
- Find IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)

## 🐛 Troubleshooting

### Database Connection Failed
- Ensure PostgreSQL is running
- Check credentials in `.env`
- Verify database `readit` exists

### Port 3000 Already in Use
- Change `PORT` in `.env` to 3001
- Or kill the process using port 3000

### Frontend Can't Connect
- Verify backend is running
- Check API URL in `frontend/src/config/api.ts`
- Ensure firewall allows port 3000


## 📊 Project Status

- ✅ **Authentication Module** - Complete
- ⏳ **Bookshelf Module** - Pending
- ⏳ **Payment Module** - Pending
- ⏳ **Search Module** - Pending
- ⏳ **Community Module** - Pending
- ⏳ **Gamification Module** - Pending
- ⏳ **Analytics Module** - Pending


**Happy Coding! 🚀**

Built with ❤️ using Clean Architecture
