import { getDatabase } from '../config/database';
import { FamilyMember, CreateFamilyMemberDto, UpdateFamilyMemberDto } from '@telegram-kk/shared';
import { env } from '../config/env';

export class FamilyMemberModel {
  /**
   * Count members with telegram_id in a family card
   */
  private static async countMembersWithTelegram(familyCardId: number, excludeMemberId?: number): Promise<number> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    let sql: string;
    const params: any[] = [familyCardId];

    if (excludeMemberId) {
      sql = isPostgres
        ? `SELECT COUNT(*) as count
           FROM family_members fm
           INNER JOIN users u ON fm.user_id = u.id
           WHERE fm.family_card_id = $1
             AND fm.id != $2
             AND u.telegram_id IS NOT NULL`
        : `SELECT COUNT(*) as count
           FROM family_members fm
           INNER JOIN users u ON fm.user_id = u.id
           WHERE fm.family_card_id = ?
             AND fm.id != ?
             AND u.telegram_id IS NOT NULL`;
      params.push(excludeMemberId);
    } else {
      sql = isPostgres
        ? `SELECT COUNT(*) as count
           FROM family_members fm
           INNER JOIN users u ON fm.user_id = u.id
           WHERE fm.family_card_id = $1
             AND u.telegram_id IS NOT NULL`
        : `SELECT COUNT(*) as count
           FROM family_members fm
           INNER JOIN users u ON fm.user_id = u.id
           WHERE fm.family_card_id = ?
             AND u.telegram_id IS NOT NULL`;
    }

    const result = await db.queryOne<{ count: number }>(sql, params);
    return result?.count || 0;
  }

  /**
   * Add a member to family card
   */
  static async addMember(data: CreateFamilyMemberDto): Promise<FamilyMember> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? `INSERT INTO family_members (family_card_id, user_id, relationship_type, relationship_subtype, order_index)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`
      : `INSERT INTO family_members (family_card_id, user_id, relationship_type, relationship_subtype, order_index)
         VALUES (?, ?, ?, ?, ?)`;

    const params = [
      data.family_card_id,
      data.user_id,
      data.relationship_type,
      data.relationship_subtype || null,
      data.order_index || 0,
    ];

    if (isPostgres) {
      const result = await db.queryOne<FamilyMember>(sql, params);
      if (!result) {
        throw new Error('Failed to add family member');
      }
      return result;
    } else {
      const result = await db.execute(sql, params);
      const created = await this.findById(result.lastInsertId!);
      if (!created) {
        throw new Error('Failed to add family member');
      }
      return created;
    }
  }

  /**
   * Remove a member from family card
   * Validates that at least one member with telegram_id remains
   */
  static async removeMember(memberId: number): Promise<boolean> {
    // Get member info
    const member = await this.findById(memberId);
    if (!member) {
      return false;
    }

    // Check if this member has telegram_id
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const userSql = isPostgres
      ? 'SELECT telegram_id FROM users WHERE id = $1'
      : 'SELECT telegram_id FROM users WHERE id = ?';

    const user = await db.queryOne<{ telegram_id: string | null }>(userSql, [member.user_id]);

    // If member has telegram_id, check if they're the last one
    if (user?.telegram_id) {
      const remainingCount = await this.countMembersWithTelegram(member.family_card_id, memberId);

      if (remainingCount === 0) {
        throw new Error('Cannot remove last member with Telegram account. Family card must have at least one member with Telegram account.');
      }
    }

    // Delete the member
    const deleteSql = isPostgres
      ? 'DELETE FROM family_members WHERE id = $1'
      : 'DELETE FROM family_members WHERE id = ?';

    const result = await db.execute(deleteSql, [memberId]);
    return result.affectedRows > 0;
  }

  /**
   * Find family member by ID
   */
  static async findById(id: number): Promise<FamilyMember | null> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_members WHERE id = $1'
      : 'SELECT * FROM family_members WHERE id = ?';

    return db.queryOne<FamilyMember>(sql, [id]);
  }

  /**
   * Find all members of a family card
   */
  static async findByFamilyCard(familyCardId: number): Promise<FamilyMember[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_members WHERE family_card_id = $1 ORDER BY order_index, created_at'
      : 'SELECT * FROM family_members WHERE family_card_id = ? ORDER BY order_index, created_at';

    return db.query<FamilyMember>(sql, [familyCardId]);
  }

  /**
   * Find all family cards a user belongs to
   */
  static async findByUser(userId: number): Promise<FamilyMember[]> {
    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const sql = isPostgres
      ? 'SELECT * FROM family_members WHERE user_id = $1'
      : 'SELECT * FROM family_members WHERE user_id = ?';

    return db.query<FamilyMember>(sql, [userId]);
  }

  /**
   * Update family member
   */
  static async update(memberId: number, data: UpdateFamilyMemberDto): Promise<FamilyMember | null> {
    const existingMember = await this.findById(memberId);
    if (!existingMember) {
      return null;
    }

    const db = getDatabase();
    const isPostgres = env.DATABASE_TYPE === 'postgres';

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.relationship_type !== undefined) {
      updates.push(isPostgres ? `relationship_type = $${paramIndex++}` : 'relationship_type = ?');
      params.push(data.relationship_type);
    }
    if (data.relationship_subtype !== undefined) {
      updates.push(isPostgres ? `relationship_subtype = $${paramIndex++}` : 'relationship_subtype = ?');
      params.push(data.relationship_subtype || null);
    }
    if (data.order_index !== undefined) {
      updates.push(isPostgres ? `order_index = $${paramIndex++}` : 'order_index = ?');
      params.push(data.order_index);
    }

    if (updates.length === 0) {
      return existingMember;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');

    const sql = `UPDATE family_members SET ${updates.join(', ')} WHERE id = ${isPostgres ? `$${paramIndex}` : '?'}`;
    params.push(memberId);

    await db.execute(sql, params);

    return this.findById(memberId);
  }

  /**
   * Reorder family members
   */
  static async reorder(familyCardId: number, memberOrders: Array<{ id: number; order_index: number }>): Promise<void> {
    const db = getDatabase();

    await db.transaction(async () => {
      for (const { id, order_index } of memberOrders) {
        await this.update(id, { order_index });
      }
    });
  }
}
