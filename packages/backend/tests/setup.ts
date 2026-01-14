// Test setup file
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret';
process.env.TELEGRAM_BOT_TOKEN = 'test-token';
process.env.ADMIN_TELEGRAM_IDS = '123456';

// Set test timeout
jest.setTimeout(10000);
