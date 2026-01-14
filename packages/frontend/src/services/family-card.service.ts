import api from './api';
import type {
  FamilyCard,
  FamilyCardWithDetails,
  FamilyMember,
  FamilyMemberWithUser,
  CreateFamilyCardDto,
  UpdateFamilyCardDto,
  CreateFamilyMemberDto,
  UpdateFamilyMemberDto,
} from '@telegram-kk/shared';

export const familyCardService = {
  /**
   * Create new family card
   */
  async create(data: CreateFamilyCardDto): Promise<FamilyCard> {
    const response = await api.post<FamilyCard>('/api/family-cards', data);
    return response.data;
  },

  /**
   * Get all family cards (user's cards or all for admin)
   */
  async getAll(params?: { limit?: number; offset?: number }): Promise<FamilyCardWithDetails[]> {
    const response = await api.get<FamilyCardWithDetails[]>('/api/family-cards', { params });
    return response.data;
  },

  /**
   * Get family card by ID (includes members)
   */
  async getById(id: number): Promise<FamilyCardWithDetails> {
    const response = await api.get<FamilyCardWithDetails>(`/api/family-cards/${id}`);
    return response.data;
  },

  /**
   * Update family card
   */
  async update(id: number, data: UpdateFamilyCardDto): Promise<FamilyCard> {
    const response = await api.put<FamilyCard>(`/api/family-cards/${id}`, data);
    return response.data;
  },

  /**
   * Delete family card (admin only)
   */
  async delete(id: number): Promise<void> {
    await api.delete(`/api/family-cards/${id}`);
  },

  /**
   * Get family cards by address
   */
  async getByAddress(addressId: number): Promise<FamilyCard[]> {
    const response = await api.get<FamilyCard[]>(`/api/family-cards/by-address/${addressId}`);
    return response.data;
  },

  // Family Member operations
  /**
   * Add member to family card
   */
  async addMember(familyCardId: number, data: Omit<CreateFamilyMemberDto, 'family_card_id'>): Promise<FamilyMember> {
    const response = await api.post<FamilyMember>(`/api/family-cards/${familyCardId}/members`, data);
    return response.data;
  },

  /**
   * Get all members of a family card
   */
  async getMembers(familyCardId: number): Promise<FamilyMemberWithUser[]> {
    const response = await api.get<FamilyMemberWithUser[]>(`/api/family-cards/${familyCardId}/members`);
    return response.data;
  },

  /**
   * Update family member
   */
  async updateMember(familyCardId: number, memberId: number, data: UpdateFamilyMemberDto): Promise<FamilyMember> {
    const response = await api.put<FamilyMember>(`/api/family-cards/${familyCardId}/members/${memberId}`, data);
    return response.data;
  },

  /**
   * Remove member from family card
   */
  async removeMember(familyCardId: number, memberId: number): Promise<void> {
    await api.delete(`/api/family-cards/${familyCardId}/members/${memberId}`);
  },

  /**
   * Reorder family members
   */
  async reorderMembers(familyCardId: number, memberOrders: Array<{ id: number; order_index: number }>): Promise<void> {
    await api.post(`/api/family-cards/${familyCardId}/members/reorder`, {
      memberOrders,
    });
  },
};
