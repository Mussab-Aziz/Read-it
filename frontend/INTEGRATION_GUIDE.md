# Frontend Integration Guide

## Installation

First, install the required dependency for AsyncStorage:

```bash
cd frontend
npm install @react-native-async-storage/async-storage
```

or

```bash
yarn add @react-native-async-storage/async-storage
```

## Usage Examples

### 1. Login Page Integration

Update `LoginPage.tsx`:

```typescript
import authService from '../../services/authService';

const handleLogin = async () => {
  try {
    const response = await authService.login({
      email,
      password
    });

    if (response.status === 'success') {
      console.log('Login successful:', response.data.user);
      navigation.navigate('GenrePreferences');
    }
  } catch (error) {
    Alert.alert('Error', 'Invalid email or password');
    console.error('Login error:', error);
  }
};
```

### 2. Signup for Reader Integration

Update `SignupForReader.tsx`:

```typescript
import authService from '../../services/authService';

const handleSignUp = async () => {
  if (!agreeToTerms) {
    Alert.alert('Required', 'Please agree to Terms and Privacy Policy');
    return;
  }

  try {
    const response = await authService.signup({
      name,
      email,
      phone,
      password,
      role: 'reader'
    });

    if (response.status === 'success') {
      console.log('Signup successful:', response.data.user);
      navigation.navigate('GenrePreferences');
    }
  } catch (error: any) {
    const errorMessage = error?.message || 'Signup failed';
    Alert.alert('Error', errorMessage);
    console.error('Signup error:', error);
  }
};
```

### 3. Signup for Author Integration

Update `SignupForAuthor.tsx`:

```typescript
import authService from '../../services/authService';

const handleSignUp = async () => {
  if (!agreeToTerms) {
    Alert.alert('Required', 'Please agree to Terms and Privacy Policy');
    return;
  }

  try {
    const response = await authService.signup({
      name,
      email,
      phone,
      password,
      pen_name: penName,
      role: 'author'
    });

    if (response.status === 'success') {
      console.log('Author signup successful:', response.data.user);
      navigation.navigate('GenrePreferences');
    }
  } catch (error: any) {
    const errorMessage = error?.message || 'Signup failed';
    Alert.alert('Error', errorMessage);
    console.error('Signup error:', error);
  }
};
```

### 4. Genre Preferences Integration

Update `GenrePreferences.tsx`:

```typescript
import { useEffect, useState } from 'react';
import authService, { Genre } from '../../services/authService';

const [genres, setGenres] = useState<Genre[]>([]);
const [loading, setLoading] = useState(true);

// Fetch genres from backend
useEffect(() => {
  const fetchGenres = async () => {
    try {
      const genresData = await authService.getGenres();
      setGenres(genresData);
    } catch (error) {
      console.error('Error fetching genres:', error);
      Alert.alert('Error', 'Failed to load genres');
    } finally {
      setLoading(false);
    }
  };

  fetchGenres();
}, []);

const handleContinue = async () => {
  if (selectedGenres.size === 0) {
    Alert.alert('Please select at least one genre');
    return;
  }

  try {
    const genreIds = Array.from(selectedGenres).map(id => {
      const genre = genres.find(g => g.name.toLowerCase() === id);
      return genre?.genre_id;
    }).filter(id => id !== undefined) as number[];

    const response = await authService.saveGenrePreferences(genreIds);

    if (response.status === 'success') {
      Alert.alert('Success', 'Genre preferences saved!');
      // Navigate to home screen
      // navigation.navigate('Home');
    }
  } catch (error) {
    console.error('Error saving preferences:', error);
    Alert.alert('Error', 'Failed to save preferences');
  }
};
```

### 5. Change Password Integration

Update `ChangePasswordPage.tsx`:

```typescript
import authService from '../../services/authService';

const handleSubmit = async () => {
  if (!newPassword.trim() || !confirmPassword.trim()) {
    Alert.alert('Please fill in all fields');
    return;
  }
  if (newPassword !== confirmPassword) {
    Alert.alert('Passwords do not match');
    return;
  }
  if (newPassword.length < 6) {
    Alert.alert('Password must be at least 6 characters');
    return;
  }

  setIsLoading(true);
  
  try {
    const response = await authService.changePassword(newPassword, confirmPassword);
    
    if (response.status === 'success') {
      Alert.alert('Success', 'Password changed successfully');
      navigation.goBack();
    }
  } catch (error) {
    console.error('Change password error:', error);
    Alert.alert('Error', 'Failed to change password');
  } finally {
    setIsLoading(false);
  }
};
```

## Getting User Information

```typescript
// Check if user is authenticated
const isAuth = await authService.isAuthenticated();

// Get stored user data
const user = await authService.getUser();

// Get fresh user data from API
const userProfile = await authService.getProfile();
```

## Logout

```typescript
const handleLogout = async () => {
  await authService.logout();
  navigation.navigate('Login');
};
```

## Network Configuration

### For Android Emulator:
Use `http://10.0.2.2:3000/api` in `frontend/src/config/api.ts`

### For iOS Simulator:
Use `http://localhost:3000/api`

### For Physical Device:
Use your machine's IP address: `http://192.168.x.x:3000/api`

To find your IP:
- Windows: `ipconfig` in CMD
- Mac/Linux: `ifconfig` in Terminal

## Error Handling

The API returns error responses in this format:

```json
{
  "status": "error",
  "message": "Error description"
}
```

Handle errors appropriately in your catch blocks:

```typescript
try {
  const response = await authService.login(credentials);
  // Handle success
} catch (error: any) {
  // Check if it's an API error response
  if (error.response?.data?.message) {
    Alert.alert('Error', error.response.data.message);
  } else {
    Alert.alert('Error', 'Network error. Please try again.');
  }
}
```

## Testing the Connection

1. Start the backend server:
```bash
cd backend
npm run dev
```

2. Start the frontend:
```bash
cd frontend
npm start
```

3. Test the signup/login flow through your app

## Troubleshooting

### Cannot connect to backend:
- Ensure backend server is running (`npm run dev`)
- Check the API_BASE_URL in `frontend/src/config/api.ts`
- For physical devices, use your machine's IP address
- Check firewall settings

### Database errors:
- Ensure PostgreSQL is running
- Verify database `readit` exists in pgAdmin4
- Check `.env` configuration in backend

### Token errors:
- Clear AsyncStorage: Add a button to call `authService.logout()`
- Check JWT_SECRET in backend `.env`
