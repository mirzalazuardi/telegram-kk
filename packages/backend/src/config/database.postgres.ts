import { Pool, PoolClient } from 'pg';
import { DatabaseAdapter } from './database.interface';

export class PostgresAdapter implements DatabaseAdapter {
  private pool: Pool;
  private client?: PoolClient;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      ssl: connectionString.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
    });
  }

  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    try {
      const result = await (this.client || this.pool).query(sql, params);
      return result.rows as T[];
    } catch (error) {
      console.error('PostgreSQL query error:', error);
      throw error;
    }
  }

  async queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    try {
      const result = await (this.client || this.pool).query(sql, params);
      return result.rows[0] || null;
    } catch (error) {
      console.error('PostgreSQL queryOne error:', error);
      throw error;
    }
  }

  async execute(sql: string, params: any[] = []): Promise<{ lastInsertId?: number; affectedRows: number }> {
    try {
      const result = await (this.client || this.pool).query(sql, params);

      // For INSERT with RETURNING clause
      const lastInsertId = result.rows[0]?.id;

      return {
        lastInsertId,
        affectedRows: result.rowCount || 0,
      };
    } catch (error) {
      console.error('PostgreSQL execute error:', error);
      throw error;
    }
  }

  async transaction<T>(callback: (adapter: DatabaseAdapter) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    this.client = client;

    try {
      await client.query('BEGIN');
      const result = await callback(this);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('PostgreSQL transaction error:', error);
      throw error;
    } finally {
      client.release();
      this.client = undefined;
    }
  }

  async runMigration(sql: string): Promise<void> {
    try {
      await this.pool.query(sql);
    } catch (error) {
      console.error('PostgreSQL migration error:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
