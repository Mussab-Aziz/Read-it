# Social Authentication Backend Implementation - Setup Instructions

## Step 1: Install Required Dependencies

Run the following command in the backend directory:

```bash
npm install google-auth-library
npm install --save-dev @types/bcrypt @types/jsonwebtoken @types/multer
```

## Step 2: Run Database Migration

Execute the migration SQL file:

```bash
# Connect to your PostgreSQL database and run:
psql -U your_username -d your_database -f migrations/add_social_auth_support.sql
```

Or manually execute the SQL in your database client.

## Step 3: Configure Environment Variables

Add the following to your `.env` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# JWT (if not already set)
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

## Step 4: Get OAuth Credentials

### Google OAuth Setup:
1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Add authorized redirect URIs (for your app)
6. Copy Client ID and Client Secret

## Step 5: API Endpoints

The following endpoints are now available:

### POST /api/auth/social/auth
Authenticate user with Google

Request body:
```json
{
  "provider": "google",
  "idToken": "provider_id_token_here",
  "role": "reader" | "author",
  "penName": "optional_pen_name_for_authors"
}
```

Response (Success):
```json
{
  "status": "SUCCESS",
  "data": {
    "user": { ... },
    "token": "jwt_token"
  }
}
```

Response (Incomplete Profile):
```json
{
  "status": "INCOMPLETE_PROFILE",
  "data": {
    "tempUserId": "temporary_session_token",
    "missingFields": ["phone"],
    "userData": {
      "name": "John Doe",
      "email": "john@example.com",
      "profileImage": "https://..."
    }
  }
}
```

### POST /api/auth/social/complete-profile
Complete user profile after social auth

Request body:
```json
{
  "tempUserId": "temporary_session_token_from_previous_response",
  "phone": "+1234567890",
  "name": "optional_if_missing",
  "penName": "optional_for_authors"
}
```

Response:
```json
{
  "status": "SUCCESS",
  "data": {
    "user": { ... },
    "token": "jwt_token"
  }
}
```

## Step 6: Test the Implementation

Use Postman or similar tool to test the endpoints with valid OAuth tokens from Google.

## Security Notes

1. **Never store OAuth access tokens** - only use them for verification
2. **Validate all tokens** on the backend before trusting user data
3. **Use HTTPS** in production for all OAuth flows
4. **Set appropriate CORS** origins for your frontend app
5. **Keep secrets secure** - never commit `.env` file to version control

## Frontend Integration Notes

The frontend will need to:
1. Integrate Google Sign-In SDK
2. Handle the incomplete profile flow
3. Store JWT tokens securely
4. Redirect to complete profile screen when needed
