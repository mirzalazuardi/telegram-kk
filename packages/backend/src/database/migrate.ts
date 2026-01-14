import fs from 'fs';
import path from 'path';
import { initDatabase } from '../config/database';
import { env } from '../config/env';

export async function runMigrations() {
  const db = initDatabase();
  const migrationsDir = path.join(__dirname, 'migrations');

  try {
    // Get all migration files
    const files = fs.readdirSync(migrationsDir)
      .filter(file => {
        if (env.DATABASE_TYPE === 'postgres') {
          return file.endsWith('.postgres.sql');
        } else {
          return file.endsWith('.sql') && !file.endsWith('.postgres.sql');
        }
      })
      .sort();

    if (files.length === 0) {
      if (env.NODE_ENV !== 'test') {
        console.log('No migration files found.');
      }
      return;
    }

    if (env.NODE_ENV !== 'test') {
      console.log(`Running ${files.length} migration(s)...`);
    }

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      await db.runMigration(sql);

      if (env.NODE_ENV !== 'test') {
        console.log(`✓ ${file}`);
      }
    }

    if (env.NODE_ENV !== 'test') {
      console.log('✓ Migrations completed');
    }
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
