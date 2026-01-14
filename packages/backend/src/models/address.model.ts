import { getDatabase } from '../config/database';
import { Address, CreateAddressDto, UpdateAddressDto } from '@telegram-kk/shared';
import { env } from '../config/env';

export class AddressModel {
  /**
   * Create a new address
   */
  static async create(data: CreateAddressDto): Promise<Address> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? `INSERT INTO addresses (province, city, district, sub_district, rt, rw, street_address, postal_code)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`
      : `INSERT INTO addresses (province, city, district, sub_district, rt, rw, street_address, postal_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
      data.province,
      data.city,
      data.district,
      data.sub_district,
      data.rt || null,
      data.rw || null,
      data.street_address,
      data.postal_code || null,
    ];

    if (isPostgres) {
      const result = await db.queryOne<Address>(sql, params);
      if (!result) {
        throw new Error('Failed to create address');
      }
      return result;
    } else {
      const result = await db.execute(sql, params);
      const created = await this.findById(result.lastInsertId!);
      if (!created) {
        throw new Error('Failed to create address');
      }
      return created;
    }
  }

  /**
   * Find address by ID
   */
  static async findById(id: number): Promise<Address | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM addresses WHERE id = $1'
      : 'SELECT * FROM addresses WHERE id = ?';

    return db.queryOne<Address>(sql, [id]);
  }

  /**
   * Update address
   */
  static async update(id: number, data: UpdateAddressDto): Promise<Address | null> {
    const existingAddress = await this.findById(id);
    if (!existingAddress) {
      return null;
    }

    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.province !== undefined) {
      updates.push(isPostgres ? `province = $${paramIndex++}` : 'province = ?');
      params.push(data.province);
    }
    if (data.city !== undefined) {
      updates.push(isPostgres ? `city = $${paramIndex++}` : 'city = ?');
      params.push(data.city);
    }
    if (data.district !== undefined) {
      updates.push(isPostgres ? `district = $${paramIndex++}` : 'district = ?');
      params.push(data.district);
    }
    if (data.sub_district !== undefined) {
      updates.push(isPostgres ? `sub_district = $${paramIndex++}` : 'sub_district = ?');
      params.push(data.sub_district);
    }
    if (data.rt !== undefined) {
      updates.push(isPostgres ? `rt = $${paramIndex++}` : 'rt = ?');
      params.push(data.rt || null);
    }
    if (data.rw !== undefined) {
      updates.push(isPostgres ? `rw = $${paramIndex++}` : 'rw = ?');
      params.push(data.rw || null);
    }
    if (data.street_address !== undefined) {
      updates.push(isPostgres ? `street_address = $${paramIndex++}` : 'street_address = ?');
      params.push(data.street_address);
    }
    if (data.postal_code !== undefined) {
      updates.push(isPostgres ? `postal_code = $${paramIndex++}` : 'postal_code = ?');
      params.push(data.postal_code || null);
    }

    if (updates.length === 0) {
      return existingAddress;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');

    const sql = `UPDATE addresses SET ${updates.join(', ')} WHERE id = ${isPostgres ? `$${paramIndex}` : '?'}`;
    params.push(id);

    await db.execute(sql, params);

    return this.findById(id);
  }

  /**
   * Delete address
   */
  static async delete(id: number): Promise<boolean> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'DELETE FROM addresses WHERE id = $1'
      : 'DELETE FROM addresses WHERE id = ?';

    const result = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }

  /**
   * Find all addresses
   */
  static async findAll(options?: { limit?: number; offset?: number }): Promise<Address[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    let sql = 'SELECT * FROM addresses ORDER BY created_at DESC';
    const params: any[] = [];

    if (options?.limit) {
      sql += isPostgres ? ` LIMIT $1` : ' LIMIT ?';
      params.push(options.limit);

      if (options?.offset) {
        sql += isPostgres ? ` OFFSET $2` : ' OFFSET ?';
        params.push(options.offset);
      }
    }

    return db.query<Address>(sql, params);
  }

  /**
   * Search addresses by keyword
   */
  static async search(keyword: string): Promise<Address[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const searchTerm = `%${keyword}%`;

    const sql = isPostgres
      ? `SELECT * FROM addresses
         WHERE province ILIKE $1
            OR city ILIKE $1
            OR district ILIKE $1
            OR sub_district ILIKE $1
            OR street_address ILIKE $1
         ORDER BY created_at DESC`
      : `SELECT * FROM addresses
         WHERE province LIKE ?
            OR city LIKE ?
            OR district LIKE ?
            OR sub_district LIKE ?
            OR street_address LIKE ?
         ORDER BY created_at DESC`;

    const params = isPostgres
      ? [searchTerm]
      : [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm];

    return db.query<Address>(sql, params);
  }
}
