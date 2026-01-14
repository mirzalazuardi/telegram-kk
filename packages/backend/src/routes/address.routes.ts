import { Router } from 'express';
import { AddressController } from '../controllers/address.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Search addresses
router.get('/search', authenticate, AddressController.search);

// Create address
router.post('/', authenticate, AddressController.create);

// Get all addresses
router.get('/', authenticate, AddressController.getAll);

// Get address by ID
router.get('/:id', authenticate, AddressController.getById);

// Update address
router.put('/:id', authenticate, AddressController.update);

// Delete address (admin only)
router.delete('/:id', authenticate, requireAdmin, AddressController.delete);

export default router;
