export interface User {
  id: number;
  telegram_id: string | null;
  nik: string | null;
  name: string;
  tempat_lahir: string | null;
  tanggal_lahir: string | null; // ISO date string
  golongan_darah: BloodType | null;
  ayah_kandung_id: number | null;
  ibu_kandung_id: number | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface CreateUserDto {
  telegram_id?: string;
  nik?: string;
  name: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  golongan_darah?: BloodType;
  ayah_kandung_id?: number;
  ibu_kandung_id?: number;
  phone?: string;
}

export interface UpdateUserDto {
  nik?: string;
  name?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  golongan_darah?: BloodType;
  ayah_kandung_id?: number;
  ibu_kandung_id?: number;
  phone?: string;
}

export interface UserWithRelations extends User {
  ayah_kandung?: User;
  ibu_kandung?: User;
  children?: User[];
}
