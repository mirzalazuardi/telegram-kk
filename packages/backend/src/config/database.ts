import { env } from './env';
import { DatabaseAdapter } from './database.interface';
import { SQLiteAdapter } from './database.sqlite';
import { PostgresAdapter } from './database.postgres';

let dbAdapter: DatabaseAdapter | null = null;

export function initDatabase(): DatabaseAdapter {
  if (dbAdapter) {
    return dbAdapter;
  }

  if (env.DATABASE_TYPE === 'postgres') {
    if (!env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required for PostgreSQL');
    }
    dbAdapter = new PostgresAdapter(env.DATABASE_URL);
    console.log('✓ Database initialized: PostgreSQL');
  } else {
    dbAdapter = new SQLiteAdapter(env.DATABASE_PATH);
    console.log('✓ Database initialized: SQLite');
  }

  return dbAdapter;
}

export function getDatabase(): DatabaseAdapter {
  if (!dbAdapter) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbAdapter;
}

export async function closeDatabase(): Promise<void> {
  if (dbAdapter) {
    await dbAdapter.close();
    dbAdapter = null;
  }
}
