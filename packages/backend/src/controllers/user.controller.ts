import { Request, Response } from 'express';
import { UserModel } from '../models/user.model';
import { CreateUserDto, UpdateUserDto, ERROR_CODES } from '@telegram-kk/shared';

export class UserController {
  /**
   * Create new user (admin only)
   * POST /api/users
   */
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserDto = req.body;

      const user = await UserModel.create(userData);

      res.status(201).json(user);
    } catch (error: any) {
      console.error('Create user error:', error);

      if (error.message?.includes('UNIQUE constraint') || error.code === '23505') {
        res.status(409).json({
          error: {
            code: ERROR_CODES.ALREADY_EXISTS,
            message: 'User with this telegram_id or NIK already exists',
          },
        });
        return;
      }

      if (error.message?.includes('NIK is required')) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: error.message,
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to create user',
        },
      });
    }
  }

  /**
   * Get all users (admin only)
   * GET /api/users
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

      const users = await UserModel.findAll({ limit, offset });

      res.json(users);
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch users',
        },
      });
    }
  }

  /**
   * Get user by ID
   * GET /api/users/:id
   */
  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid user ID',
          },
        });
        return;
      }

      const user = await UserModel.findById(id);

      if (!user) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'User not found',
          },
        });
        return;
      }

      res.json(user);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch user',
        },
      });
    }
  }

  /**
   * Update user
   * PUT /api/users/:id
   */
  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid user ID',
          },
        });
        return;
      }

      // Check authorization: user can only update their own data unless admin
      if (!req.user?.isAdmin && req.user?.id !== id) {
        res.status(403).json({
          error: {
            code: ERROR_CODES.FORBIDDEN,
            message: 'You can only update your own data',
          },
        });
        return;
      }

      const updateData: UpdateUserDto = req.body;
      const user = await UserModel.update(id, updateData);

      if (!user) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'User not found',
          },
        });
        return;
      }

      res.json(user);
    } catch (error: any) {
      console.error('Update user error:', error);

      if (error.message?.includes('NIK is required')) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: error.message,
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to update user',
        },
      });
    }
  }

  /**
   * Delete user (admin only)
   * DELETE /api/users/:id
   */
  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid user ID',
          },
        });
        return;
      }

      const deleted = await UserModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'User not found',
          },
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to delete user',
        },
      });
    }
  }

  /**
   * Search users by NIK or name
   * GET /api/users/search?q=keyword
   */
  static async search(req: Request, res: Response): Promise<void> {
    try {
      const keyword = req.query.q as string;

      if (!keyword) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Search keyword required',
          },
        });
        return;
      }

      // Search by NIK or name
      const users = await UserModel.findAll();
      const filtered = users.filter(
        (user) =>
          user.nik?.includes(keyword) || user.name.toLowerCase().includes(keyword.toLowerCase())
      );

      res.json(filtered);
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to search users',
        },
      });
    }
  }
}
