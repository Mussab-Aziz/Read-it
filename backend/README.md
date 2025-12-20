# 📡 Read-it Backend API

> Enterprise-grade RESTful API built with Node.js, Express, and TypeScript following Clean Architecture principles. Powers the Read-it digital book platform with secure authentication, payment processing, and real-time features.

[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://www.postgresql.org/)

---

## 🏗️ Clean Architecture

This backend implements **Clean Architecture** (Uncle Bob's principles) ensuring maintainability, testability, and scalability.

### Architecture Layers

```
┌────────────────────────────────────────────────────────────┐
│  Interface Layer (HTTP Controllers & Routes)               │
│  • Handles HTTP requests/responses                         │
│  • Input validation and sanitization                       │
│  • Response formatting                                     │
├────────────────────────────────────────────────────────────┤
│  Application Layer (Use Cases & Business Logic)            │
│  • Orchestrates business operations                        │
│  • Defines application-specific logic                      │
│  • Independent of frameworks                               │
├────────────────────────────────────────────────────────────┤
│  Domain Layer (Entities & Business Rules)                  │
│  • Core business entities and rules                        │
│  • Framework-independent                                   │
│  • Repository interfaces (contracts)                       │
├────────────────────────────────────────────────────────────┤
│  Infrastructure Layer (Database & External Services)       │
│  • PostgreSQL database implementations                     │
│  • Stripe payment integration                              │
│  • Email service (Nodemailer)                             │
│  • File storage                                            │
└────────────────────────────────────────────────────────────┘
```

### Project Structure

```
backend/
├── src/
│   ├── modules/                      # Feature modules
│   │   ├── auth/                     # Authentication & User Management
│   │   │   ├── domain/
│   │   │   │   ├── entities/         # User, Role entities
│   │   │   │   └── repositories/     # IAuthRepository interface
│   │   │   ├── application/
│   │   │   │   └── usecases/         # SignUp, Login, ChangePassword
│   │   │   ├── infrastructure/
│   │   │   │   └── repositories/     # AuthRepository (PostgreSQL)
│   │   │   └── interface/
│   │   │       ├── controllers/      # AuthController
│   │   │       └── routes/           # Auth routes
│   │   │
│   │   ├── books/                    # Book Management (Authors)
│   │   │   ├── domain/
│   │   │   ├── application/
│   │   │   ├── infrastructure/
│   │   │   └── interface/
│   │   │
│   │   ├── search/                   # Book Search & Discovery
│   │   ├── cart/                     # Shopping Cart
│   │   ├── payments/                 # Stripe Payment Integration
│   │   ├── library/                  # User's Digital Library
│   │   └── notifications/            # Push Notifications
│   │
│   ├── shared/                       # Shared resources
│   │   ├── database/
│   │   │   └── config.ts             # PostgreSQL connection pool
│   │   ├── middleware/
│   │   │   ├── auth.ts               # JWT authentication
│   │   │   └── errorHandler.ts       # Global error handling
│   │   ├── services/
│   │   │   ├── StripeService.ts      # Stripe payment service
│   │   │   └── EmailService.ts       # Email notifications
│   │   └── utils/
│   │       └── AppError.ts           # Custom error classes
│   │
│   └── index.ts                      # Server entry point
│
├── uploads/                          # File uploads storage
│   ├── covers/                       # Book cover images
│   ├── manuscripts/                  # Book manuscripts
│   └── profiles/                     # User profile images
│
├── .env                              # Environment configuration
├── .env.example                      # Environment template
├── package.json                      # Dependencies
├── tsconfig.json                     # TypeScript configuration
├── API_DOCUMENTATION.md              # Complete API reference
└── ARCHITECTURE.md                   # Detailed architecture docs
```

### Benefits of This Architecture

- ✅ **Testability** - Each layer can be tested independently
- ✅ **Maintainability** - Clear separation of concerns
- ✅ **Flexibility** - Easy to swap implementations (e.g., switch databases)
- ✅ **Scalability** - Add features without breaking existing code
- ✅ **Framework Independence** - Core business logic doesn't depend on Express
- ✅ **Database Agnostic** - Domain layer doesn't know about PostgreSQL

---

## 🚀 Quick Start

### Prerequisites

Ensure you have these installed:

- **Node.js** v16 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** v12 or higher ([Download](https://www.postgresql.org/))
- **pgAdmin4** - PostgreSQL GUI tool
- **npm** or **yarn** - Package manager

### Installation Steps

#### 1. Install Dependencies

```bash
cd backend
npm install
```

**Key dependencies installed:**
- `express` - Web framework
- `typescript` - Type safety
- `pg` - PostgreSQL client
- `jsonwebtoken` - JWT authentication
- `bcrypt` - Password hashing
- `stripe` - Payment processing
- `nodemailer` - Email service
- `multer` - File uploads
- `dotenv` - Environment variables

#### 2. Database Setup

**Create Database:**
```sql
-- Open pgAdmin4 and run:
CREATE DATABASE readit_db;
```

**Run Database Schema:**
1. Open `db.sql` (located in root folder)
2. Execute the entire script in pgAdmin4
3. This creates all tables, indexes, and initial data

**Verify Tables Created:**
```sql
-- Check all tables
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Should see:
-- books, cart_items, genres, notifications, 
-- orders, order_items, payment_methods, 
-- user_genres, user_library, users
```

#### 3. Environment Configuration

Create `.env` file in backend directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_NAME=readit_db
DB_PORT=5432

# JWT Authentication
JWT_SECRET=your_super_secure_random_secret_key_min_32_chars
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:19006

# Email Configuration (Gmail Example)
# Generate App Password: https://myaccount.google.com/apppasswords
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password

# Frontend URL (for password reset links)
FRONTEND_URL=http://localhost:3000

# Stripe Payment Configuration
# Get from: https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

**Security Best Practices:**
- Never commit `.env` to version control
- Use different secrets for development and production
- Rotate secrets regularly
- Use strong, random JWT secrets (min 32 characters)

#### 4. Start Development Server

```bash
npm run dev
```

**Expected Output:**
```
[INFO] ts-node-dev ver. 2.0.0
🚀 Server running on http://localhost:3000
📱 Android emulator can access via http://10.0.2.2:3000
✅ Database connected successfully
✅ Email service is ready to send messages
```

✅ **Backend is now running!**

---

## 🧪 Testing the API

### Health Check

```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-21T00:00:00.000Z",
  "database": "connected",
  "email": "configured"
}
```

### Test User Signup

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "reader"
  }'
```

**Success Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "user_id": "uuid-here",
      "name": "Test User",
      "email": "test@example.com",
      "role": "reader"
    },
    "token": "jwt-token-here"
  }
}
```

### Test User Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Protected Endpoint

```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Using Postman

Import the API collection: `Read-it-API.postman_collection.json`

**Collection includes:**
- All authentication endpoints
- Book management endpoints
- Search and discovery
- Cart and payment operations
- Pre-configured environment variables

---

## 📚 API Overview

### Authentication Module
```
POST   /api/auth/signup              # Register new user
POST   /api/auth/login               # User login
POST   /api/auth/forgot-password     # Request password reset
POST   /api/auth/reset-password      # Reset password
POST   /api/auth/change-password     # Change password (auth required)
GET    /api/auth/profile             # Get user profile
PUT    /api/auth/profile             # Update profile
POST   /api/auth/profile-image       # Upload profile image
GET    /api/auth/genres              # Get all genres
POST   /api/auth/genre-preferences   # Save preferences
GET    /api/auth/genre-preferences   # Get user preferences
POST   /api/auth/deactivate-account  # Deactivate account
POST   /api/auth/delete-account      # Delete account
POST   /api/auth/reactivate-account  # Reactivate account
```

### Books Module (Authors)
```
POST   /api/books/create             # Create new book
GET    /api/books/my-books           # Get author's books
GET    /api/books/:bookId            # Get book details
PUT    /api/books/:bookId            # Update book
POST   /api/books/:bookId/upload-cover       # Upload cover
POST   /api/books/:bookId/upload-manuscript  # Upload manuscript
```

### Search Module (Readers)
```
GET    /api/search/books             # Search with filters
GET    /api/search/books/:bookId     # Get book details
GET    /api/search/popular           # Popular books
GET    /api/search/category/:cat     # Books by category
GET    /api/search/categories        # All categories
GET    /api/search/tags              # All tags
```

### Cart Module
```
POST   /api/cart                     # Add to cart
GET    /api/cart                     # Get cart items
DELETE /api/cart/:bookId             # Remove from cart
DELETE /api/cart                     # Clear cart
```

### Payments Module (Stripe)
```
POST   /api/payments/methods         # Save payment method
GET    /api/payments/methods         # Get saved methods
PUT    /api/payments/methods/:id/default  # Set default
DELETE /api/payments/methods/:id     # Delete method
POST   /api/payments/orders          # Create order
GET    /api/payments/orders          # Order history
GET    /api/payments/orders/:id      # Order details
```

### Library Module
```
GET    /api/library                  # User's library
GET    /api/library/access/:bookId   # Check access
POST   /api/library/add-free         # Add free book
```

### Notifications Module
```
GET    /api/notifications            # All notifications
GET    /api/notifications/unread     # Unread only
GET    /api/notifications/unread-count  # Unread count
PUT    /api/notifications/:id/read   # Mark as read
PUT    /api/notifications/mark-all-read # Mark all read
```

**📖 Complete Documentation:** See `API_DOCUMENTATION.md`

---

## 🔐 Security Features

### Authentication & Authorization
- **JWT Tokens** - Stateless authentication
- **Role-Based Access** - Reader/Author permissions
- **Token Expiration** - Configurable expiry
- **Password Hashing** - Bcrypt with salt rounds
- **Protected Routes** - Middleware-based protection

### Data Security
- **SQL Injection Prevention** - Parameterized queries
- **XSS Protection** - Input sanitization
- **CORS Configuration** - Whitelist origins
- **Password Validation** - Strength requirements
- **Email Verification** - Account verification flow

### Payment Security
- **Stripe Integration** - PCI-compliant
- **Token-based Cards** - No raw card storage
- **Secure Webhooks** - Signature verification
- **Encrypted Transmission** - HTTPS required in production

### File Security
- **File Type Validation** - Whitelist allowed types
- **File Size Limits** - Prevent abuse
- **Secure Storage** - Organized upload structure
- **Path Traversal Prevention** - Sanitized filenames

---

## 🛠️ Development

### Development Mode

```bash
# Start with auto-reload
npm run dev

# Server restarts automatically on file changes
# Uses ts-node-dev for TypeScript compilation
```

### Production Build

```bash
# Compile TypeScript to JavaScript
npm run build

# Start production server
npm start
```


### Adding New Module

Follow Clean Architecture pattern:

```bash
backend/src/modules/new-module/
├── domain/
│   ├── entities/        # Define entities
│   └── repositories/    # Define repository interface
├── application/
│   └── usecases/        # Define use cases
├── infrastructure/
│   └── repositories/    # Implement repository
└── interface/
    ├── controllers/     # Create controller
    └── routes/          # Define routes
```

### Code Style

```bash
# Format code (if ESLint/Prettier configured)
npm run lint
npm run format
```

---

## 📊 Monitoring & Logging

### Current Logging
```typescript
// Example log output
📨 POST /api/auth/login
📨 GET /api/books/my-books
✅ Database connected successfully
❌ Error: Invalid credentials
```

### Future Enhancements
- **Winston** - Structured logging
- **Morgan** - HTTP request logging
- **Sentry** - Error tracking
- **Prometheus** - Metrics collection

---

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Error: connect ECONNREFUSED
✓ Verify PostgreSQL is running
✓ Check DB_* credentials in .env
✓ Ensure database 'readit_db' exists
✓ Check PostgreSQL is listening on port 5432

# Test connection
psql -U postgres -d readit_db -h localhost
```

### Port Already in Use

```bash
# Error: EADDRINUSE :::3000
# Change PORT in .env to 3001
# Or kill process using port 3000:

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### Module Not Found Errors

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Verify TypeScript compilation
npx tsc --noEmit
```

### Stripe Integration Issues

```bash
# Error: STRIPE_SECRET_KEY not configured
✓ Add STRIPE_SECRET_KEY to .env
✓ Get key from: https://dashboard.stripe.com/test/apikeys
✓ Restart server after adding

# Error: Invalid API key
✓ Ensure using correct environment (test/live)
✓ Verify no extra spaces in .env
✓ Check key starts with sk_test_ for test mode
```

### Email Service Issues

```bash
# Error: Invalid login
✓ Use Gmail App Password, not regular password
✓ Generate at: https://myaccount.google.com/apppasswords
✓ Enable 2FA on Google account first
✓ Check EMAIL_USER and EMAIL_PASS in .env
```

---

## 🚀 Deployment

### Prerequisites
- Production PostgreSQL database
- HTTPS/SSL certificate
- Environment variables configured
- Stripe live API keys

### Environment Configuration

```env
NODE_ENV=production
PORT=443
DB_HOST=your-db-host.com
DB_SSL=true

# Use production Stripe keys
STRIPE_SECRET_KEY=sk_live_your_live_key
```

### Deployment Platforms

**Recommended:**
- **Heroku** - Easy deployment
- **AWS EC2** - Full control
- **DigitalOcean** - Simple setup
- **Railway** - Modern platform

### Security Checklist

- [ ] Use HTTPS only
- [ ] Set secure headers (Helmet.js)
- [ ] Enable rate limiting
- [ ] Use production database
- [ ] Rotate all secrets
- [ ] Enable database backups
- [ ] Set up monitoring
- [ ] Configure proper CORS
- [ ] Use environment variables
- [ ] Enable request logging

---

**Built with Clean Architecture principles**  
*Maintainable • Testable • Scalable* 🚀

- ✅ User registration (Reader & Author)
- ✅ User login with JWT authentication
- ✅ Password change functionality
- ✅ Genre preferences management
- ✅ Protected routes with JWT middleware
- ✅ Clean Architecture design
- ✅ TypeScript for type safety
- ✅ PostgreSQL with connection pooling
- ✅ Comprehensive error handling

## 🛠️ Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm start` - Start production server
- `npm run build` - Build TypeScript to JavaScript

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. Login/Signup returns a JWT token
2. Include token in subsequent requests:
   ```
   Authorization: Bearer <your-jwt-token>
   ```
3. Tokens expire after 7 days (configurable)

## 🗃️ Database Schema

The application uses the following main tables:

- `users` - User accounts (readers and authors)
- `genres` - Book genres
- `user_genres` - User genre preferences

See `db.sql` for the complete schema.

## 📱 Frontend Integration

### React Native Integration Example:

```typescript
// Login function
const login = async (email: string, password: string) => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (data.status === 'success') {
      // Store token
      await AsyncStorage.setItem('token', data.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
      return data.data;
    }
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// Protected request example
const getProfile = async () => {
  const token = await AsyncStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/api/auth/profile', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  return await response.json();
};
```

## 🧪 Testing Database Connection

```bash
# In backend directory
npm run dev
```

Look for:
```
✅ Database connected successfully
🚀 Server running on http://localhost:3000
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| DB_HOST | Database host | localhost |
| DB_PORT | Database port | 5432 |
| DB_NAME | Database name | readit |
| DB_USER | Database user | postgres |
| DB_PASSWORD | Database password | - |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRES_IN | Token expiration | 7d |
| CORS_ORIGIN | Allowed CORS origin | * |

## 🐛 Troubleshooting

### Database Connection Issues:
1. Ensure PostgreSQL is running
2. Verify database name matches in .env and pgAdmin4
3. Check credentials in .env file
4. Ensure db.sql has been executed

### Port Already in Use:
```bash
# Change PORT in .env file
PORT=3001
```

## 📦 Dependencies

- **express** - Web framework
- **pg** - PostgreSQL client
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - CORS middleware
- **dotenv** - Environment variables
- **typescript** - Type safety
