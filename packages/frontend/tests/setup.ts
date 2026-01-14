import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock Telegram SDK
global.Telegram = {
  WebApp: {
    initData: '',
    initDataUnsafe: {},
    ready: () => {},
    close: () => {},
  },
} as any;
