import fs from 'fs';
import path from 'path';
import { initDatabase } from '../config/database';
import { env } from '../config/env';

async function runMigrations() {
  console.log('Running database migrations...');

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
      console.log('No migration files found.');
      return;
    }

    console.log(`Found ${files.length} migration file(s)`);

    for (const file of files) {
      console.log(`\nRunning migration: ${file}`);
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      await db.runMigration(sql);
      console.log(`✓ ${file} completed successfully`);
    }

    console.log('\n✓ All migrations completed successfully!');
  } catch (error) {
    console.error('\n✗ Migration failed:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations();
}

export { runMigrations };
