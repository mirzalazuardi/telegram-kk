import api from './api';
import type { Address, CreateAddressDto, UpdateAddressDto } from '@telegram-kk/shared';

export const addressService = {
  /**
   * Create new address
   */
  async create(data: CreateAddressDto): Promise<Address> {
    const response = await api.post<Address>('/api/addresses', data);
    return response.data;
  },

  /**
   * Get all addresses
   */
  async getAll(params?: { limit?: number; offset?: number }): Promise<Address[]> {
    const response = await api.get<Address[]>('/api/addresses', { params });
    return response.data;
  },

  /**
   * Get address by ID
   */
  async getById(id: number): Promise<Address> {
    const response = await api.get<Address>(`/api/addresses/${id}`);
    return response.data;
  },

  /**
   * Update address
   */
  async update(id: number, data: UpdateAddressDto): Promise<Address> {
    const response = await api.put<Address>(`/api/addresses/${id}`, data);
    return response.data;
  },

  /**
   * Delete address (admin only)
   */
  async delete(id: number): Promise<void> {
    await api.delete(`/api/addresses/${id}`);
  },

  /**
   * Search addresses
   */
  async search(keyword: string): Promise<Address[]> {
    const response = await api.get<Address[]>('/api/addresses/search', {
      params: { q: keyword },
    });
    return response.data;
  },
};
