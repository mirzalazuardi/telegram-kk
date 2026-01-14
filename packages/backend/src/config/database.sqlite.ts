import Database from 'better-sqlite3';
import { DatabaseAdapter } from './database.interface';
import fs from 'fs';
import path from 'path';

export class SQLiteAdapter implements DatabaseAdapter {
  private db: Database.Database;

  constructor(dbPath: string) {
    // Ensure directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('journal_mode = WAL');
  }

  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.all(...params) as T[];
    } catch (error) {
      console.error('SQLite query error:', error);
      throw error;
    }
  }

  async queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    try {
      const stmt = this.db.prepare(sql);
      return (stmt.get(...params) as T) || null;
    } catch (error) {
      console.error('SQLite queryOne error:', error);
      throw error;
    }
  }

  async execute(sql: string, params: any[] = []): Promise<{ lastInsertId?: number; affectedRows: number }> {
    try {
      const stmt = this.db.prepare(sql);
      const result = stmt.run(...params);

      return {
        lastInsertId: result.lastInsertRowid as number,
        affectedRows: result.changes,
      };
    } catch (error) {
      console.error('SQLite execute error:', error);
      throw error;
    }
  }

  async transaction<T>(callback: (adapter: DatabaseAdapter) => Promise<T>): Promise<T> {
    const transaction = this.db.transaction((cb: () => T) => cb());

    try {
      return transaction(() => callback(this));
    } catch (error) {
      console.error('SQLite transaction error:', error);
      throw error;
    }
  }

  async runMigration(sql: string): Promise<void> {
    try {
      this.db.exec(sql);
    } catch (error) {
      console.error('SQLite migration error:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    this.db.close();
  }
}
