import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Authenticate with Telegram
router.post('/telegram', AuthController.authenticateWithTelegram);

// Get current user (requires authentication)
router.get('/me', authenticate, AuthController.getCurrentUser);

export default router;
