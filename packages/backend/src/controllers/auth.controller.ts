import { Request, Response } from 'express';
import { UserModel } from '../models/user.model';
import { validateTelegramInitData, isAdminTelegramId } from '../utils/telegram.utils';
import { generateToken } from '../utils/jwt.utils';
import { ERROR_CODES } from '@telegram-kk/shared';

export class AuthController {
  /**
   * Authenticate user via Telegram initData
   * POST /api/auth/telegram
   */
  static async authenticateWithTelegram(req: Request, res: Response): Promise<void> {
    try {
      const { initData } = req.body;

      if (!initData) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'initData is required',
          },
        });
        return;
      }

      // Validate Telegram initData
      const validatedData = validateTelegramInitData(initData);

      if (!validatedData || !validatedData.user) {
        res.status(401).json({
          error: {
            code: ERROR_CODES.INVALID_TELEGRAM_DATA,
            message: 'Invalid Telegram data',
          },
        });
        return;
      }

      const telegramUser = validatedData.user;
      const telegramId = telegramUser.id.toString();

      // Find or create user
      let user = await UserModel.findByTelegramId(telegramId);

      if (!user) {
        // Create new user
        const userName = [telegramUser.first_name, telegramUser.last_name]
          .filter(Boolean)
          .join(' ') || telegramUser.username || 'User';

        user = await UserModel.create({
          telegram_id: telegramId,
          name: userName,
        });
      }

      // Check if user is admin
      const isAdmin = isAdminTelegramId(telegramId);

      // Generate JWT token
      const token = generateToken({
        id: user.id,
        telegram_id: user.telegram_id!,
        nik: user.nik,
        name: user.name,
        isAdmin,
      });

      res.json({
        token,
        user: {
          id: user.id,
          telegram_id: user.telegram_id,
          nik: user.nik,
          name: user.name,
          isAdmin,
        },
      });
    } catch (error) {
      console.error('Authentication error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Authentication failed',
        },
      });
    }
  }

  /**
   * Get current authenticated user
   * GET /api/auth/me
   */
  static async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Not authenticated',
          },
        });
        return;
      }

      const user = await UserModel.findById(req.user.id);

      if (!user) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'User not found',
          },
        });
        return;
      }

      res.json({
        id: user.id,
        telegram_id: user.telegram_id,
        nik: user.nik,
        name: user.name,
        tempat_lahir: user.tempat_lahir,
        tanggal_lahir: user.tanggal_lahir,
        golongan_darah: user.golongan_darah,
        phone: user.phone,
        isAdmin: req.user.isAdmin,
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to get user data',
        },
      });
    }
  }
}
