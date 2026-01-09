import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { AuthController } from '../controllers/AuthController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const authController = new AuthController();

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/profile/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadProfileImage = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (jpeg, jpg, png, gif) are allowed!'));
    }
  }
});

// Public routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/genres', authController.getGenres);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/reactivate-account', authController.reactivateAccount);

// Social authentication routes
router.post('/social/auth', authController.socialAuth);
router.post('/social/complete-profile', authController.completeProfile);

// Social authentication routes
router.post('/social/auth', authController.socialAuth);
router.post('/social/complete-profile', authController.completeProfile);

// Protected routes
router.post('/change-password', authenticateToken, authController.changePassword);
router.post('/genre-preferences', authenticateToken, authController.saveGenrePreferences);
router.get('/genre-preferences', authenticateToken, authController.getGenrePreferences);
router.post('/switch-role', authenticateToken, authController.switchRole);
router.get('/profile', authenticateToken, authController.getProfile);
router.put('/profile', authenticateToken, authController.updateProfile);
router.post('/profile-image', authenticateToken, uploadProfileImage.single('profile_image'), authController.uploadProfileImage);
router.post('/deactivate-account', authenticateToken, authController.deactivateAccount);
router.delete('/delete-account', authenticateToken, authController.deleteAccount);

export default router;
