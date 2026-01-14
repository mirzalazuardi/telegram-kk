import { getDatabase } from '../config/database';
import { FamilyCard, CreateFamilyCardDto, UpdateFamilyCardDto } from '@telegram-kk/shared';
import { env } from '../config/env';

export class FamilyCardModel {
  /**
   * Create a new family card
   */
  static async create(data: CreateFamilyCardDto): Promise<FamilyCard> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? `INSERT INTO family_cards (nomor_kk, address_id, head_of_family_id, created_by)
         VALUES ($1, $2, $3, $4)
         RETURNING *`
      : `INSERT INTO family_cards (nomor_kk, address_id, head_of_family_id, created_by)
         VALUES (?, ?, ?, ?)`;

    const params = [
      data.nomor_kk,
      data.address_id,
      data.head_of_family_id || null,
      data.created_by,
    ];

    if (isPostgres) {
      const result = await db.queryOne<FamilyCard>(sql, params);
      if (!result) {
        throw new Error('Failed to create family card');
      }
      return result;
    } else {
      const result = await db.execute(sql, params);
      const created = await this.findById(result.lastInsertId!);
      if (!created) {
        throw new Error('Failed to create family card');
      }
      return created;
    }
  }

  /**
   * Find family card by ID
   */
  static async findById(id: number): Promise<FamilyCard | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_cards WHERE id = $1'
      : 'SELECT * FROM family_cards WHERE id = ?';

    return db.queryOne<FamilyCard>(sql, [id]);
  }

  /**
   * Find family card by nomor KK
   */
  static async findByNomorKK(nomorKK: string): Promise<FamilyCard | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_cards WHERE nomor_kk = $1'
      : 'SELECT * FROM family_cards WHERE nomor_kk = ?';

    return db.queryOne<FamilyCard>(sql, [nomorKK]);
  }

  /**
   * Find all family cards for an address
   */
  static async findByAddress(addressId: number): Promise<FamilyCard[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_cards WHERE address_id = $1 ORDER BY created_at DESC'
      : 'SELECT * FROM family_cards WHERE address_id = ? ORDER BY created_at DESC';

    return db.query<FamilyCard>(sql, [addressId]);
  }

  /**
   * Update family card
   */
  static async update(id: number, data: UpdateFamilyCardDto): Promise<FamilyCard | null> {
    const existingCard = await this.findById(id);
    if (!existingCard) {
      return null;
    }

    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.nomor_kk !== undefined) {
      updates.push(isPostgres ? `nomor_kk = $${paramIndex++}` : 'nomor_kk = ?');
      params.push(data.nomor_kk);
    }
    if (data.address_id !== undefined) {
      updates.push(isPostgres ? `address_id = $${paramIndex++}` : 'address_id = ?');
      params.push(data.address_id);
    }
    if (data.head_of_family_id !== undefined) {
      updates.push(isPostgres ? `head_of_family_id = $${paramIndex++}` : 'head_of_family_id = ?');
      params.push(data.head_of_family_id || null);
    }

    if (updates.length === 0) {
      return existingCard;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');

    const sql = `UPDATE family_cards SET ${updates.join(', ')} WHERE id = ${isPostgres ? `$${paramIndex}` : '?'}`;
    params.push(id);

    await db.execute(sql, params);

    return this.findById(id);
  }

  /**
   * Delete family card
   */
  static async delete(id: number): Promise<boolean> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'DELETE FROM family_cards WHERE id = $1'
      : 'DELETE FROM family_cards WHERE id = ?';

    const result = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }

  /**
   * Find all family cards
   */
  static async findAll(options?: { limit?: number; offset?: number }): Promise<FamilyCard[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    let sql = 'SELECT * FROM family_cards ORDER BY created_at DESC';
    const params: any[] = [];

    if (options?.limit) {
      sql += isPostgres ? ` LIMIT $1` : ' LIMIT ?';
      params.push(options.limit);

      if (options?.offset) {
        sql += isPostgres ? ` OFFSET $2` : ' OFFSET ?';
        params.push(options.offset);
      }
    }

    return db.query<FamilyCard>(sql, params);
  }

  /**
   * Check if user can manage this family card
   * User can manage if they are a member with telegram_id
   */
  static async canUserManage(familyCardId: number, userId: number): Promise<boolean> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? `SELECT COUNT(*) as count
         FROM family_members fm
         INNER JOIN users u ON fm.user_id = u.id
         WHERE fm.family_card_id = $1
           AND fm.user_id = $2
           AND u.telegram_id IS NOT NULL`
      : `SELECT COUNT(*) as count
         FROM family_members fm
         INNER JOIN users u ON fm.user_id = u.id
         WHERE fm.family_card_id = ?
           AND fm.user_id = ?
           AND u.telegram_id IS NOT NULL`;

    const result = await db.queryOne<{ count: number }>(sql, [familyCardId, userId]);
    return (result?.count || 0) > 0;
  }
}
