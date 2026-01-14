import { Request, Response } from 'express';
import { FamilyMemberModel } from '../models/family-member.model';
import { FamilyCardModel } from '../models/family-card.model';
import { CreateFamilyMemberDto, UpdateFamilyMemberDto, ERROR_CODES } from '@telegram-kk/shared';

export class FamilyMemberController {
  /**
   * Add member to family card
   * POST /api/family-cards/:familyCardId/members
   */
  static async addMember(req: Request, res: Response): Promise<void> {
    try {
      const familyCardId = parseInt(req.params.familyCardId, 10);

      if (isNaN(familyCardId)) {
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
        const canManage = await FamilyCardModel.canUserManage(familyCardId, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have permission to manage this family card',
            },
          });
          return;
        }
      }

      const memberData: CreateFamilyMemberDto = {
        ...req.body,
        family_card_id: familyCardId,
      };

      const member = await FamilyMemberModel.addMember(memberData);

      res.status(201).json(member);
    } catch (error: any) {
      console.error('Add family member error:', error);

      if (error.message?.includes('UNIQUE constraint') || error.code === '23505') {
        res.status(409).json({
          error: {
            code: ERROR_CODES.ALREADY_EXISTS,
            message: 'User is already a member of this family card',
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to add family member',
        },
      });
    }
  }

  /**
   * Get all members of a family card
   * GET /api/family-cards/:familyCardId/members
   */
  static async getMembers(req: Request, res: Response): Promise<void> {
    try {
      const familyCardId = parseInt(req.params.familyCardId, 10);

      if (isNaN(familyCardId)) {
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
        const canManage = await FamilyCardModel.canUserManage(familyCardId, req.user!.id);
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

      const members = await FamilyMemberModel.findByFamilyCard(familyCardId);

      res.json(members);
    } catch (error) {
      console.error('Get family members error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch family members',
        },
      });
    }
  }

  /**
   * Update family member
   * PUT /api/family-cards/:familyCardId/members/:memberId
   */
  static async updateMember(req: Request, res: Response): Promise<void> {
    try {
      const familyCardId = parseInt(req.params.familyCardId, 10);
      const memberId = parseInt(req.params.memberId, 10);

      if (isNaN(familyCardId) || isNaN(memberId)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid family card or member ID',
          },
        });
        return;
      }

      // Check authorization
      if (!req.user!.isAdmin) {
        const canManage = await FamilyCardModel.canUserManage(familyCardId, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have permission to manage this family card',
            },
          });
          return;
        }
      }

      const updateData: UpdateFamilyMemberDto = req.body;
      const member = await FamilyMemberModel.update(memberId, updateData);

      if (!member) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Family member not found',
          },
        });
        return;
      }

      res.json(member);
    } catch (error) {
      console.error('Update family member error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to update family member',
        },
      });
    }
  }

  /**
   * Remove member from family card
   * DELETE /api/family-cards/:familyCardId/members/:memberId
   */
  static async removeMember(req: Request, res: Response): Promise<void> {
    try {
      const familyCardId = parseInt(req.params.familyCardId, 10);
      const memberId = parseInt(req.params.memberId, 10);

      if (isNaN(familyCardId) || isNaN(memberId)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid family card or member ID',
          },
        });
        return;
      }

      // Check authorization
      if (!req.user!.isAdmin) {
        const canManage = await FamilyCardModel.canUserManage(familyCardId, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have permission to manage this family card',
            },
          });
          return;
        }
      }

      const removed = await FamilyMemberModel.removeMember(memberId);

      if (!removed) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Family member not found',
          },
        });
        return;
      }

      res.status(204).send();
    } catch (error: any) {
      console.error('Remove family member error:', error);

      if (error.message?.includes('at least one member with Telegram account')) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.LAST_TELEGRAM_MEMBER,
            message: error.message,
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to remove family member',
        },
      });
    }
  }

  /**
   * Reorder family members
   * POST /api/family-cards/:familyCardId/members/reorder
   */
  static async reorderMembers(req: Request, res: Response): Promise<void> {
    try {
      const familyCardId = parseInt(req.params.familyCardId, 10);

      if (isNaN(familyCardId)) {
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
        const canManage = await FamilyCardModel.canUserManage(familyCardId, req.user!.id);
        if (!canManage) {
          res.status(403).json({
            error: {
              code: ERROR_CODES.FORBIDDEN,
              message: 'You do not have permission to manage this family card',
            },
          });
          return;
        }
      }

      const { memberOrders } = req.body;

      if (!Array.isArray(memberOrders)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'memberOrders must be an array',
          },
        });
        return;
      }

      await FamilyMemberModel.reorder(familyCardId, memberOrders);

      res.status(204).send();
    } catch (error) {
      console.error('Reorder family members error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to reorder family members',
        },
      });
    }
  }
}
