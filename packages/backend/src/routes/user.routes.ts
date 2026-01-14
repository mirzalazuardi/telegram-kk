import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Search users (authenticated)
router.get('/search', authenticate, UserController.search);

// Create user (admin only)
router.post('/', authenticate, requireAdmin, UserController.create);

// Get all users (admin only)
router.get('/', authenticate, requireAdmin, UserController.getAll);

// Get user by ID (authenticated)
router.get('/:id', authenticate, UserController.getById);

// Update user (self or admin)
router.put('/:id', authenticate, UserController.update);

// Delete user (admin only)
router.delete('/:id', authenticate, requireAdmin, UserController.delete);

export default router;
