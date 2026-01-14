import { Router } from 'express';
import { FamilyMemberController } from '../controllers/family-member.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

// Reorder members
router.post('/reorder', authenticate, FamilyMemberController.reorderMembers);

// Add member to family card
router.post('/', authenticate, FamilyMemberController.addMember);

// Get all members of a family card
router.get('/', authenticate, FamilyMemberController.getMembers);

// Update family member
router.put('/:memberId', authenticate, FamilyMemberController.updateMember);

// Remove member from family card
router.delete('/:memberId', authenticate, FamilyMemberController.removeMember);

export default router;
