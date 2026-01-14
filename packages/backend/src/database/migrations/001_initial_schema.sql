-- Migration: 001_initial_schema
-- Description: Create initial database schema for district resident management

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT UNIQUE,
  nik TEXT UNIQUE,
  name TEXT NOT NULL,
  tempat_lahir TEXT,
  tanggal_lahir DATE,
  golongan_darah TEXT CHECK(golongan_darah IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  ayah_kandung_id INTEGER,
  ibu_kandung_id INTEGER,
  phone TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ayah_kandung_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (ibu_kandung_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Addresses table
CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  sub_district TEXT NOT NULL,
  rt TEXT,
  rw TEXT,
  street_address TEXT NOT NULL,
  postal_code TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(province, city, district, sub_district, rt, rw, street_address)
);

-- Family Cards (Kartu Keluarga) table
CREATE TABLE IF NOT EXISTS family_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_kk TEXT UNIQUE NOT NULL,
  address_id INTEGER NOT NULL,
  head_of_family_id INTEGER,
  created_by TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE CASCADE,
  FOREIGN KEY (head_of_family_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Family Members (relationships) table
CREATE TABLE IF NOT EXISTS family_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_card_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  relationship_type TEXT NOT NULL CHECK(relationship_type IN ('ayah', 'ibu', 'anak', 'mertua', 'saudara')),
  relationship_subtype TEXT,
  order_index INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (family_card_id) REFERENCES family_cards(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(family_card_id, user_id)
);

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT UNIQUE NOT NULL,
  name TEXT,
  added_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_nik ON users(nik);
CREATE INDEX IF NOT EXISTS idx_family_cards_address ON family_cards(address_id);
CREATE INDEX IF NOT EXISTS idx_family_cards_head ON family_cards(head_of_family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_card ON family_members(family_card_id);
CREATE INDEX IF NOT EXISTS idx_family_members_user ON family_members(user_id);
CREATE INDEX IF NOT EXISTS idx_family_members_relationship ON family_members(relationship_type);
