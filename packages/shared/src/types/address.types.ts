export interface Address {
  id: number;
  province: string;
  city: string;
  district: string;
  sub_district: string;
  rt: string | null;
  rw: string | null;
  street_address: string;
  postal_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAddressDto {
  province: string;
  city: string;
  district: string;
  sub_district: string;
  rt?: string;
  rw?: string;
  street_address: string;
  postal_code?: string;
}

export interface UpdateAddressDto {
  province?: string;
  city?: string;
  district?: string;
  sub_district?: string;
  rt?: string;
  rw?: string;
  street_address?: string;
  postal_code?: string;
}
