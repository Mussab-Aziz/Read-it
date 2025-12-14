# Read-it Backend API

## Authentication Module - API Endpoints

Base URL: `http://localhost:3000/api`

---

### 1. **Signup - Reader**

**Endpoint:** `POST /api/auth/signup`

**Description:** Register a new reader account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "role": "reader"
}
```

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "user_id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "role": "reader",
      "is_active": true,
      "created_at": "2025-12-05T...",
      "updated_at": "2025-12-05T..."
    },
    "token": "jwt-token-here"
  }
}
```

---

### 2. **Signup - Author**

**Endpoint:** `POST /api/auth/signup`

**Description:** Register a new author account

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "pen_name": "J.S. Writer",
  "password": "password123",
  "role": "author"
}
```

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "user_id": "uuid-here",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "+1234567890",
      "pen_name": "J.S. Writer",
      "role": "author",
      "is_active": true,
      "created_at": "2025-12-05T...",
      "updated_at": "2025-12-05T..."
    },
    "token": "jwt-token-here"
  }
}
```

---

### 3. **Login**

**Endpoint:** `POST /api/auth/login`

**Description:** Login with email and password

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "user_id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "role": "reader",
      "is_active": true,
      "created_at": "2025-12-05T...",
      "updated_at": "2025-12-05T..."
    },
    "token": "jwt-token-here"
  }
}
```

---

### 4. **Get All Genres**

**Endpoint:** `GET /api/auth/genres`

**Description:** Get list of all available genres

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "genres": [
      {
        "genre_id": 1,
        "name": "Fiction"
      },
      {
        "genre_id": 2,
        "name": "Novel"
      }
      // ... more genres
    ]
  }
}
```

---

### 5. **Save Genre Preferences** 🔒

**Endpoint:** `POST /api/auth/genre-preferences`

**Description:** Save user's genre preferences

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "genreIds": [1, 6, 10]
}
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Genre preferences saved successfully"
  }
}
```

---

### 6. **Change Password** 🔒

**Endpoint:** `POST /api/auth/change-password`

**Description:** Change user password

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Password changed successfully"
  }
}
```

---

### 7. **Get User Profile** 🔒

**Endpoint:** `GET /api/auth/profile`

**Description:** Get current user profile

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "user_id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "role": "reader",
      "is_active": true,
      "created_at": "2025-12-05T...",
      "updated_at": "2025-12-05T..."
    }
  }
}
```

---

## Error Responses

**400 - Validation Error:**
```json
{
  "status": "error",
  "message": "Valid email is required"
}
```

**401 - Unauthorized:**
```json
{
  "status": "error",
  "message": "Invalid email or password"
}
```

**409 - Conflict:**
```json
{
  "status": "error",
  "message": "Email already registered"
}
```

**500 - Internal Server Error:**
```json
{
  "status": "error",
  "message": "Internal server error"
}
```

---

## Authentication Flow

1. **Signup/Login** → Receive JWT token
2. **Store Token** → Save token in frontend (AsyncStorage/SecureStore)
3. **Make Authenticated Requests** → Include token in Authorization header
4. **Token Format:** `Bearer <jwt-token>`

---

## Notes

- 🔒 indicates protected endpoints that require authentication
- JWT tokens expire after 7 days (configurable in .env)
- All requests/responses use `application/json` content type
- Database name should match what's in your pgAdmin4 (default: `readit`)
