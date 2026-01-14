import { getDatabase } from '../config/database';
import { User, CreateUserDto, UpdateUserDto } from '@telegram-kk/shared';
import { env } from '../config/env';

export class UserModel {
  /**
   * Calculate age from birth date
   */
  private static calculateAge(birthDate: string): number {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Validate NIK requirement for users 16+ years old
   */
  private static validateNIKRequirement(data: { nik?: string | null; tanggal_lahir?: string | null }): void {
    if (data.tanggal_lahir) {
      const age = this.calculateAge(data.tanggal_lahir);

      if (age >= 16 && !data.nik) {
        throw new Error('NIK is required for users 16 years old or older');
      }
    }
  }

  /**
   * Create a new user
   */
  static async create(data: CreateUserDto): Promise<User> {
    // Validate NIK requirement
    this.validateNIKRequirement(data);

    const db = getDatabase();

    const isPostgres = env.DATABASE_TYPE === 'postgres';
    const sql = isPostgres
      ? `INSERT INTO users (telegram_id, nik, name, tempat_lahir, tanggal_lahir, golongan_darah, ayah_kandung_id, ibu_kandung_id, phone)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`
      : `INSERT INTO users (telegram_id, nik, name, tempat_lahir, tanggal_lahir, golongan_darah, ayah_kandung_id, ibu_kandung_id, phone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
      data.telegram_id || null,
      data.nik || null,
      data.name,
      data.tempat_lahir || null,
      data.tanggal_lahir || null,
      data.golongan_darah || null,
      data.ayah_kandung_id || null,
      data.ibu_kandung_id || null,
      data.phone || null,
    ];

    if (isPostgres) {
      const result = await db.queryOne<User>(sql, params);
      if (!result) {
        throw new Error('Failed to create user');
      }
      return result;
    } else {
      const result = await db.execute(sql, params);
      const created = await this.findById(result.lastInsertId!);
      if (!created) {
        throw new Error('Failed to create user');
      }
      return created;
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id: number): Promise<User | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM users WHERE id = $1'
      : 'SELECT * FROM users WHERE id = ?';

    return db.queryOne<User>(sql, [id]);
  }

  /**
   * Find user by Telegram ID
   */
  static async findByTelegramId(telegramId: string): Promise<User | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM users WHERE telegram_id = $1'
      : 'SELECT * FROM users WHERE telegram_id = ?';

    return db.queryOne<User>(sql, [telegramId]);
  }

  /**
   * Find user by NIK
   */
  static async findByNIK(nik: string): Promise<User | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM users WHERE nik = $1'
      : 'SELECT * FROM users WHERE nik = ?';

    return db.queryOne<User>(sql, [nik]);
  }

  /**
   * Update user
   */
  static async update(id: number, data: UpdateUserDto): Promise<User | null> {
    // First, get existing user to validate NIK requirement
    const existingUser = await this.findById(id);
    if (!existingUser) {
      return null;
    }

    // Merge existing data with updates for validation
    const mergedData = {
      nik: data.nik !== undefined ? data.nik : existingUser.nik,
      tanggal_lahir: data.tanggal_lahir !== undefined ? data.tanggal_lahir : existingUser.tanggal_lahir,
    };

    // Validate NIK requirement
    this.validateNIKRequirement(mergedData);

    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.nik !== undefined) {
      updates.push(isPostgres ? `nik = $${paramIndex++}` : 'nik = ?');
      params.push(data.nik || null);
    }
    if (data.name !== undefined) {
      updates.push(isPostgres ? `name = $${paramIndex++}` : 'name = ?');
      params.push(data.name);
    }
    if (data.tempat_lahir !== undefined) {
      updates.push(isPostgres ? `tempat_lahir = $${paramIndex++}` : 'tempat_lahir = ?');
      params.push(data.tempat_lahir || null);
    }
    if (data.tanggal_lahir !== undefined) {
      updates.push(isPostgres ? `tanggal_lahir = $${paramIndex++}` : 'tanggal_lahir = ?');
      params.push(data.tanggal_lahir || null);
    }
    if (data.golongan_darah !== undefined) {
      updates.push(isPostgres ? `golongan_darah = $${paramIndex++}` : 'golongan_darah = ?');
      params.push(data.golongan_darah || null);
    }
    if (data.ayah_kandung_id !== undefined) {
      updates.push(isPostgres ? `ayah_kandung_id = $${paramIndex++}` : 'ayah_kandung_id = ?');
      params.push(data.ayah_kandung_id || null);
    }
    if (data.ibu_kandung_id !== undefined) {
      updates.push(isPostgres ? `ibu_kandung_id = $${paramIndex++}` : 'ibu_kandung_id = ?');
      params.push(data.ibu_kandung_id || null);
    }
    if (data.phone !== undefined) {
      updates.push(isPostgres ? `phone = $${paramIndex++}` : 'phone = ?');
      params.push(data.phone || null);
    }

    if (updates.length === 0) {
      return existingUser;
    }

    updates.push(isPostgres ? `updated_at = CURRENT_TIMESTAMP` : 'updated_at = CURRENT_TIMESTAMP');

    const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ${isPostgres ? `$${paramIndex}` : '?'}`;
    params.push(id);

    await db.execute(sql, params);

    return this.findById(id);
  }

  /**
   * Delete user
   */
  static async delete(id: number): Promise<boolean> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'DELETE FROM users WHERE id = $1'
      : 'DELETE FROM users WHERE id = ?';

    const result = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }

  /**
   * Find all users
   */
  static async findAll(options?: { limit?: number; offset?: number }): Promise<User[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    let sql = 'SELECT * FROM users ORDER BY created_at DESC';
    const params: any[] = [];

    if (options?.limit) {
      sql += isPostgres ? ` LIMIT $1` : ' LIMIT ?';
      params.push(options.limit);

      if (options?.offset) {
        sql += isPostgres ? ` OFFSET $2` : ' OFFSET ?';
        params.push(options.offset);
      }
    }

    return db.query<User>(sql, params);
  }
}
