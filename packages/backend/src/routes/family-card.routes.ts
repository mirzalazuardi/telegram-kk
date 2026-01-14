import { Router } from 'express';
import { FamilyCardController } from '../controllers/family-card.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';
import familyMemberRoutes from './family-member.routes';

const router = Router();

// Nest family member routes under family cards
router.use('/:familyCardId/members', familyMemberRoutes);

// Get family cards by address
router.get('/by-address/:addressId', authenticate, FamilyCardController.getByAddress);

// Create family card
router.post('/', authenticate, FamilyCardController.create);

// Get all family cards (filtered by access level)
router.get('/', authenticate, FamilyCardController.getAll);

// Get family card by ID
router.get('/:id', authenticate, FamilyCardController.getById);

// Update family card
router.put('/:id', authenticate, FamilyCardController.update);

// Delete family card (admin only)
router.delete('/:id', authenticate, requireAdmin, FamilyCardController.delete);

export default router;
