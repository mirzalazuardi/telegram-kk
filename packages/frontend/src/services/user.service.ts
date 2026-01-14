import api from './api';
import type { User, CreateUserDto, UpdateUserDto } from '@telegram-kk/shared';

export const userService = {
  /**
   * Create new user (admin only)
   */
  async create(data: CreateUserDto): Promise<User> {
    const response = await api.post<User>('/api/users', data);
    return response.data;
  },

  /**
   * Get all users (admin only)
   */
  async getAll(params?: { limit?: number; offset?: number }): Promise<User[]> {
    const response = await api.get<User[]>('/api/users', { params });
    return response.data;
  },

  /**
   * Get user by ID
   */
  async getById(id: number): Promise<User> {
    const response = await api.get<User>(`/api/users/${id}`);
    return response.data;
  },

  /**
   * Update user
   */
  async update(id: number, data: UpdateUserDto): Promise<User> {
    const response = await api.put<User>(`/api/users/${id}`, data);
    return response.data;
  },

  /**
   * Delete user (admin only)
   */
  async delete(id: number): Promise<void> {
    await api.delete(`/api/users/${id}`);
  },

  /**
   * Search users
   */
  async search(keyword: string): Promise<User[]> {
    const response = await api.get<User[]>('/api/users/search', {
      params: { q: keyword },
    });
    return response.data;
  },
};
