import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  DATABASE_PATH: process.env.DATABASE_PATH || path.join(__dirname, '../../data/database.sqlite'),
  JWT_SECRET: process.env.JWT_SECRET || 'development-secret-key',
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
  ADMIN_TELEGRAM_IDS: (process.env.ADMIN_TELEGRAM_IDS || '').split(',').filter(Boolean),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
} as const;

// Validate required environment variables
export function validateEnv(): void {
  const required = ['JWT_SECRET', 'TELEGRAM_BOT_TOKEN'];

  if (env.NODE_ENV === 'production') {
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
}
