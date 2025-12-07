# Read-it Backend

Backend API for the Read-it application built with Clean Architecture principles.

## 🏗️ Architecture

This backend follows **Clean Architecture** with the following layers:

```
backend/
├── src/
│   ├── modules/
│   │   └── auth/
│   │       ├── domain/           # Business entities & interfaces
│   │       │   ├── entities/
│   │       │   └── repositories/
│   │       ├── application/      # Use cases (business logic)
│   │       │   └── usecases/
│   │       ├── infrastructure/   # External implementations
│   │       │   └── repositories/
│   │       └── interface/        # Controllers & routes
│   │           ├── controllers/
│   │           └── routes/
│   └── shared/
│       ├── database/             # Database configuration
│       ├── middleware/           # Express middleware
│       └── utils/                # Utilities
```

### Layer Responsibilities:

1. **Domain Layer**: Core business logic, entities, and interfaces
2. **Application Layer**: Use cases that orchestrate business operations
3. **Infrastructure Layer**: Database implementations, external services
4. **Interface Layer**: HTTP controllers, routes, request/response handling

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Set up database:**
   - Open pgAdmin4
   - Create a database named `readit`
   - Run the SQL script from `db.sql` in the root folder

3. **Configure environment variables:**
   - Update `backend/.env` with your database credentials:
```env
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_NAME=readit
DB_PORT=5432
JWT_SECRET=my_super_secure_secret_123
```

4. **Start the server:**
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Testing the API

1. **Health check:**
```bash
curl http://localhost:3000/health
```

2. **Test signup:**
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

## 📚 API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed API endpoints.

## 🔑 Key Features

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

## 🤝 Contributing

This backend is part of the Read-it project. Follow the clean architecture principles when adding new features.

## 📄 License

ISC
