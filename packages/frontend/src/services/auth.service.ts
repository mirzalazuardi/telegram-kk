import api from './api';
import type { AuthResponse, AuthUser } from '@telegram-kk/shared';

export const authService = {
  /**
   * Authenticate with Telegram initData
   */
  async loginWithTelegram(initData: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/telegram', {
      initData,
    });
    return response.data;
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<AuthUser> {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },
};
