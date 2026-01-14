import { Address } from './address.types';
import { User } from './user.types';

export interface FamilyCard {
  id: number;
  nomor_kk: string;
  address_id: number;
  head_of_family_id: number | null;
  created_by: string; // telegram_id
  created_at: string;
  updated_at: string;
}

export interface FamilyMember {
  id: number;
  family_card_id: number;
  user_id: number;
  relationship_type: RelationshipType;
  relationship_subtype: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export type RelationshipType = 'ayah' | 'ibu' | 'anak' | 'mertua' | 'saudara';

export interface FamilyCardWithDetails extends FamilyCard {
  address: Address;
  head_of_family?: User;
  members: FamilyMemberWithUser[];
}

export interface FamilyMemberWithUser extends FamilyMember {
  user: User;
}

export interface CreateFamilyCardDto {
  nomor_kk: string;
  address_id: number;
  head_of_family_id?: number;
  members?: CreateFamilyMemberDto[];
}

export interface UpdateFamilyCardDto {
  nomor_kk?: string;
  address_id?: number;
  head_of_family_id?: number;
}

export interface CreateFamilyMemberDto {
  user_id: number;
  relationship_type: RelationshipType;
  relationship_subtype?: string;
  order_index?: number;
}

export interface UpdateFamilyMemberDto {
  relationship_type?: RelationshipType;
  relationship_subtype?: string;
  order_index?: number;
}
