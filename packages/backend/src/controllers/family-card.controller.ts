import { Request, Response } from 'express';
import { FamilyCardModel } from '../models/family-card.model';
import { FamilyMemberModel } from '../models/family-member.model';
import { CreateFamilyCardDto, UpdateFamilyCardDto, ERROR_CODES } from '@telegram-kk/shared';

export class FamilyCardController {
  /**
   * Create new family card
   * POST /api/family-cards
   */
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const familyCardData: CreateFamilyCardDto = req.body;

      // Set created_by from authenticated user
      familyCardData.created_by = req.user!.telegram_id;

      const familyCard = await FamilyCardModel.create(familyCardData);

      res.status(201).json(familyCard);
    } catch (error: any) {
      console.error('Create family card error:', error);

      if (error.message?.includes('UNIQUE constraint') || error.code === '23505') {
        res.status(409).json({
          error: {
            code: ERROR_CODES.ALREADY_EXISTS,
            message: 'Family card with this nomor_kk already exists',
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to create family card',
        },
      });
    }
  }

  /**
   * Get all family cards (admin) or user's family cards
   * GET /api/family-cards
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

      // Admin can see all
      if (req.user!.isAdmin) {
        const familyCards = await FamilyCardModel.findAll({ limit, offset });
        res.json(familyCards);
        return;
      }

      // Regular users can only see family cards they're members of
      const userFamilyMembers = await FamilyMemberModel.findByUser(req.user!.id);
      const familyCardIds = userFamilyMembers.map((fm) => fm.family_card_id);

      const allFamilyCards = await FamilyCardModel.findAll();
      const userFamilyCards = allFamilyCards.filter((fc) => familyCardIds.includes(fc.id));

      res.json(userFamilyCards);
    } catch (error) {
      console.error('Get all family cards error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch family cards',
        },
      });
    }
  }

  /**
   * Get family card by ID
   * GET /api/family-cards/:id
   */
  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid family card ID',
          },
        });
        return;
      }

      const familyCard = await FamilyCardModel.findById(id);

      if (!familyCard) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Family card not found',
          },
        });
        return;
      }

      // Check authorization
      if (!req.user!.isAdmin) {
        const canManage = await FamilyCardModel.canUserManage(id, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have access to this family card',
            },
          });
          return;
        }
      }

      // Get members
      const members = await FamilyMemberModel.findByFamilyCard(id);

      res.json({
        ...familyCard,
        members,
      });
    } catch (error) {
      console.error('Get family card error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch family card',
        },
      });
    }
  }

  /**
   * Update family card
   * PUT /api/family-cards/:id
   */
  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid family card ID',
          },
        });
        return;
      }

      // Check authorization
      if (!req.user!.isAdmin) {
        const canManage = await FamilyCardModel.canUserManage(id, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have permission to update this family card',
            },
          });
          return;
        }
      }

      const updateData: UpdateFamilyCardDto = req.body;
      const familyCard = await FamilyCardModel.update(id, updateData);

      if (!familyCard) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Family card not found',
          },
        });
        return;
      }

      res.json(familyCard);
    } catch (error) {
      console.error('Update family card error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to update family card',
        },
      });
    }
  }

  /**
   * Delete family card (admin only)
   * DELETE /api/family-cards/:id
   */
  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid family card ID',
          },
        });
        return;
      }

      const deleted = await FamilyCardModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Family card not found',
          },
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete family card error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to delete family card',
        },
      });
    }
  }

  /**
   * Get family cards by address
   * GET /api/family-cards/by-address/:addressId
   */
  static async getByAddress(req: Request, res: Response): Promise<void> {
    try {
      const addressId = parseInt(req.params.addressId, 10);

      if (isNaN(addressId)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid address ID',
          },
        });
        return;
      }

      const familyCards = await FamilyCardModel.findByAddress(addressId);

      res.json(familyCards);
    } catch (error) {
      console.error('Get family cards by address error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch family cards',
        },
      });
    }
  }
}
