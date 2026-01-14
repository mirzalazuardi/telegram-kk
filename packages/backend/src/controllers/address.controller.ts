import { Request, Response } from 'express';
import { AddressModel } from '../models/address.model';
import { CreateAddressDto, UpdateAddressDto, ERROR_CODES } from '@telegram-kk/shared';

export class AddressController {
  /**
   * Create new address
   * POST /api/addresses
   */
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const addressData: CreateAddressDto = req.body;

      const address = await AddressModel.create(addressData);

      res.status(201).json(address);
    } catch (error: any) {
      console.error('Create address error:', error);

      if (error.message?.includes('UNIQUE constraint') || error.code === '23505') {
        res.status(409).json({
          error: {
            code: ERROR_CODES.ALREADY_EXISTS,
            message: 'Address already exists',
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to create address',
        },
      });
    }
  }

  /**
   * Get all addresses
   * GET /api/addresses
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

      const addresses = await AddressModel.findAll({ limit, offset });

      res.json(addresses);
    } catch (error) {
      console.error('Get all addresses error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch addresses',
        },
      });
    }
  }

  /**
   * Get address by ID
   * GET /api/addresses/:id
   */
  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid address ID',
          },
        });
        return;
      }

      const address = await AddressModel.findById(id);

      if (!address) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Address not found',
          },
        });
        return;
      }

      res.json(address);
    } catch (error) {
      console.error('Get address error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to fetch address',
        },
      });
    }
  }

  /**
   * Update address
   * PUT /api/addresses/:id
   */
  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid address ID',
          },
        });
        return;
      }

      const updateData: UpdateAddressDto = req.body;
      const address = await AddressModel.update(id, updateData);

      if (!address) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Address not found',
          },
        });
        return;
      }

      res.json(address);
    } catch (error) {
      console.error('Update address error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to update address',
        },
      });
    }
  }

  /**
   * Delete address (admin only)
   * DELETE /api/addresses/:id
   */
  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({
          error: {
            code: ERROR_CODES.INVALID_INPUT,
            message: 'Invalid address ID',
          },
        });
        return;
      }

      const deleted = await AddressModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: ERROR_CODES.NOT_FOUND,
            message: 'Address not found',
          },
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete address error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to delete address',
        },
      });
    }
  }

  /**
   * Search addresses
   * GET /api/addresses/search?q=keyword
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

      const addresses = await AddressModel.search(keyword);

      res.json(addresses);
    } catch (error) {
      console.error('Search addresses error:', error);
      res.status(500).json({
        error: {
          code: ERROR_CODES.INTERNAL_SERVER_ERROR,
          message: 'Failed to search addresses',
        },
      });
    }
  }
}
