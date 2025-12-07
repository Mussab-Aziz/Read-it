# Read-it Backend Architecture

## Clean Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React Native)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  LoginPage   │  │ SignupPage   │  │ GenrePref.   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                   ┌────────▼────────┐                        │
│                   │  authService.ts  │                       │
│                   └────────┬────────┘                        │
└────────────────────────────┼──────────────────────────────────┘
                             │ HTTP Requests
                             │
┌────────────────────────────▼──────────────────────────────────┐
│                    BACKEND (Node.js + Express)                │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              INTERFACE LAYER (HTTP)                     │ │
│  │  ┌──────────────┐         ┌──────────────┐             │ │
│  │  │ auth.routes  │────────▶│AuthController│             │ │
│  │  │  (Express)   │         │   (Handler)  │             │ │
│  │  └──────────────┘         └──────┬───────┘             │ │
│  └─────────────────────────────────┼─────────────────────┘ │
│                                     │                        │
│  ┌─────────────────────────────────▼─────────────────────┐ │
│  │           APPLICATION LAYER (Use Cases)               │ │
│  │  ┌──────────────┐  ┌─────────────┐  ┌─────────────┐  │ │
│  │  │ SignupUseCase│  │ LoginUseCase│  │ChangePasswd │  │ │
│  │  └──────┬───────┘  └─────┬───────┘  └──────┬──────┘  │ │
│  │         │                 │                 │          │ │
│  │  ┌──────▼─────────────────▼─────────────────▼──────┐  │ │
│  │  │      SaveGenrePrefsUseCase │ GetGenresUseCase   │  │ │
│  │  └──────┬─────────────────┬─────────────────┬──────┘  │ │
│  └─────────┼─────────────────┼─────────────────┼────────┘ │
│            │                 │                 │            │
│  ┌─────────▼─────────────────▼─────────────────▼────────┐ │
│  │              DOMAIN LAYER (Business Logic)           │ │
│  │  ┌────────────┐     ┌──────────────────────────┐    │ │
│  │  │   User     │     │  Repository Interfaces   │    │ │
│  │  │  Entity    │     │  - IUserRepository       │    │ │
│  │  └────────────┘     │  - IGenreRepository      │    │ │
│  │                     └──────────┬───────────────┘    │ │
│  └────────────────────────────────┼─────────────────────┘ │
│                                   │                        │
│  ┌────────────────────────────────▼─────────────────────┐ │
│  │        INFRASTRUCTURE LAYER (External)               │ │
│  │  ┌─────────────────┐    ┌──────────────────┐        │ │
│  │  │ UserRepository  │    │  GenreRepository │        │ │
│  │  │ (PostgreSQL)    │    │   (PostgreSQL)   │        │ │
│  │  └────────┬────────┘    └─────────┬────────┘        │ │
│  └───────────┼──────────────────────┼──────────────────┘ │
└──────────────┼──────────────────────┼────────────────────┘
               │                      │
               └──────────┬───────────┘
                          │
┌─────────────────────────▼─────────────────────────┐
│              PostgreSQL Database                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐    │
│  │  users   │  │  genres  │  │ user_genres  │    │
│  └──────────┘  └──────────┘  └──────────────┘    │
└────────────────────────────────────────────────────┘
```

## Request Flow Example: User Signup

```
1. User fills signup form in React Native
   ↓
2. authService.signup() called with user data
   ↓
3. HTTP POST to /api/auth/signup
   ↓
4. auth.routes receives request
   ↓
5. AuthController.signup() handles request
   ↓
6. SignupUseCase.execute() performs business logic:
   - Validates input
   - Checks if email exists (via IUserRepository)
   - Hashes password
   - Creates user
   - Generates JWT token
   ↓
7. UserRepository.create() inserts into database
   ↓
8. PostgreSQL stores user data
   ↓
9. Response flows back up:
   UserRepository → SignupUseCase → AuthController → HTTP Response
   ↓
10. Frontend receives user data + JWT token
   ↓
11. Token stored in AsyncStorage
   ↓
12. User navigated to Genre Preferences
```

## File Structure

```
backend/src/modules/auth/
│
├── domain/                          # Core business layer
│   ├── entities/
│   │   └── User.ts                 # User entity & DTOs
│   └── repositories/
│       ├── IUserRepository.ts      # User repository interface
│       └── IGenreRepository.ts     # Genre repository interface
│
├── application/                     # Use cases layer
│   └── usecases/
│       ├── SignupUseCase.ts        # Signup business logic
│       ├── LoginUseCase.ts         # Login business logic
│       ├── ChangePasswordUseCase.ts
│       ├── SaveGenrePreferencesUseCase.ts
│       └── GetGenresUseCase.ts
│
├── infrastructure/                  # External implementations
│   └── repositories/
│       ├── UserRepository.ts       # PostgreSQL user repo
│       └── GenreRepository.ts      # PostgreSQL genre repo
│
└── interface/                       # HTTP/API layer
    ├── controllers/
    │   └── AuthController.ts       # Request handlers
    └── routes/
        └── auth.routes.ts          # Route definitions
```

## Authentication Flow

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ 1. POST /api/auth/login
       │    { email, password }
       ▼
┌─────────────────────┐
│  AuthController     │
│  .login()           │
└──────┬──────────────┘
       │ 2. Execute use case
       ▼
┌─────────────────────┐
│  LoginUseCase       │
│  .execute()         │
└──────┬──────────────┘
       │ 3. Find user
       ▼
┌─────────────────────┐
│  UserRepository     │
│  .findByEmail()     │
└──────┬──────────────┘
       │ 4. Query DB
       ▼
┌─────────────────────┐
│  PostgreSQL         │
│  SELECT * FROM      │
│  users WHERE...     │
└──────┬──────────────┘
       │ 5. Return user
       ▼
┌─────────────────────┐
│  LoginUseCase       │
│  - Compare password │
│  - Generate JWT     │
└──────┬──────────────┘
       │ 6. Return response
       ▼
┌─────────────────────┐
│  Client             │
│  Store token        │
│  Navigate to home   │
└─────────────────────┘
```

## Dependency Flow (Clean Architecture)

```
┌──────────────────────────────────────────────────┐
│                                                  │
│  Interface Layer (Controllers, Routes)          │
│                     ↓                            │
│  Application Layer (Use Cases)                   │
│                     ↓                            │
│  Domain Layer (Entities, Interfaces)             │
│                     ↑                            │
│  Infrastructure Layer (Repositories, DB)         │
│                                                  │
└──────────────────────────────────────────────────┘

Note: Dependencies point INWARD
- Infrastructure depends on Domain (implements interfaces)
- Application depends on Domain (uses interfaces)
- Interface depends on Application (calls use cases)
```

## Key Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Testability**: Business logic can be tested without database
3. **Flexibility**: Easy to swap PostgreSQL for MongoDB
4. **Maintainability**: Changes in one layer don't affect others
5. **Scalability**: Easy to add new features following the pattern

## Middleware Flow

```
Request
  ↓
CORS Middleware
  ↓
JSON Parser
  ↓
Route Handler
  ↓
JWT Auth Middleware (protected routes only)
  ↓
Controller
  ↓
Use Case
  ↓
Repository
  ↓
Database
  ↓
Response
  ↓
Error Handler (if error occurs)
```

## Database Relationships

```
┌─────────────────┐
│     users       │
│─────────────────│
│ user_id (PK)    │─────┐
│ name            │     │
│ email           │     │
│ password_hash   │     │
│ role            │     │
│ pen_name        │     │
└─────────────────┘     │
                        │
                        │ 1:N
                        │
                        ▼
              ┌─────────────────┐
              │  user_genres    │
              │─────────────────│
              │ id (PK)         │
              │ user_id (FK)    │
              │ genre_id (FK)   │
              └─────┬───────────┘
                    │
                    │ N:1
                    │
                    ▼
              ┌─────────────────┐
              │    genres       │
              │─────────────────│
              │ genre_id (PK)   │
              │ name            │
              └─────────────────┘
```
