import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/genres', authController.getGenres);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/reactivate-account', authController.reactivateAccount);

// Protected routes
router.post('/change-password', authenticateToken, authController.changePassword);
router.post('/genre-preferences', authenticateToken, authController.saveGenrePreferences);
router.get('/profile', authenticateToken, authController.getProfile);
router.post('/deactivate-account', authenticateToken, authController.deactivateAccount);
router.delete('/delete-account', authenticateToken, authController.deleteAccount);

export default router;
