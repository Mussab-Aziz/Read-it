# Read-it Backend API

RESTful API built with Node.js, Express, and TypeScript. Powers the Read-it platform with authentication, payment processing, and book management.

[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://www.postgresql.org/)

---

## Architecture

Clean Architecture implementation with domain-driven design principles.

### Project Structure

```
backend/
├── src/
│   ├── modules/              # Feature modules
│   │   ├── auth/             # Authentication & user management
│   │   ├── books/            # Book management (authors)
│   │   ├── bookshelf/        # User's digital library
│   │   ├── search/           # Book search & discovery
│   │   ├── payments/         # Stripe integration
│   │   └── notifications/    # Real-time notifications
│   └── shared/               # Shared resources
│       ├── database/         # PostgreSQL connection
│       ├── middleware/       # Auth, error handling
│       ├── services/         # Stripe, email services
│       └── utils/            # Helper functions
├── uploads/                  # File storage
│   ├── covers/               # Book covers
│   ├── manuscripts/          # EPUB files
│   └── profile/              # Profile images
└── migrations/               # Database migrations
```

---

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment (.env):**
   ```env
   # Database
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_NAME=readit_db
   DB_PORT=5432

   # JWT
   JWT_SECRET=your_secret_key
   JWT_EXPIRES_IN=7d

   # Email (Gmail)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password

   # Stripe
   STRIPE_SECRET_KEY=sk_test_your_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_key
   ```

3. **Run database migrations:**
   - Execute `db.sql` (root folder) in PostgreSQL
   - Run migration files in `migrations/` folder

4. **Start development server:**
   ```bash
   npm run dev
   ```

Server runs at `http://localhost:3000` (Android: `http://10.0.2.2:3000`)

---

## API Modules

**Authentication:** User signup/login, social auth (Google, Facebook, Apple), profile management  
**Books:** CRUD operations, cover/manuscript uploads, author book management  
**Search:** Book discovery with filters, categories, trending books  
**Bookshelf:** User library, purchase history, book access  
**Payments:** Stripe integration, payment methods, order processing  
**Notifications:** Real-time updates for purchases and activities

📖 **Detailed API docs:** [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

---

- ✅ **Testability** - Each layer can be tested independently
## Tech Stack

**Core:** Node.js, Express, TypeScript  
**Database:** PostgreSQL with connection pooling  
**Auth:** JWT tokens, bcrypt password hashing, OAuth 2.0  
**Payments:** Stripe API  
**Email:** Nodemailer  
**File Uploads:** Multer  

---

## Development

```bash
npm run dev  # Auto-reload on changes
```

**Scripts:**
- `npm run dev` - Development server with nodemon
- `npm start` - Production server
- `npm run build` - Compile TypeScript

---

## Environment Variables

See `.env.example` for all required variables. Key configurations:
- Database credentials
- JWT secret for authentication
- Stripe keys for payments
- Email service credentials (Gmail/SMTP)

---

## License

MIT License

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
