import { UserModel } from '../../src/models/user.model';
import { initDatabase, closeDatabase } from '../../src/config/database';
import { runMigrations } from '../../src/database/migrate';

describe('UserModel', () => {
  beforeAll(async () => {
    initDatabase();
    await runMigrations();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  afterEach(async () => {
    // Clean up users table after each test
    const db = await import('../../src/config/database');
    await db.getDatabase().execute('DELETE FROM users');
  });

  describe('create', () => {
    it('should create a user with telegram_id and NIK', async () => {
      const userData = {
        telegram_id: '123456',
        nik: '3201234567890123',
        name: 'John Doe',
        tempat_lahir: 'Jakarta',
        tanggal_lahir: '1990-01-15',
        golongan_darah: 'A+' as const,
        phone: '081234567890',
      };

      const user = await UserModel.create(userData);

      expect(user.id).toBeDefined();
      expect(user.telegram_id).toBe(userData.telegram_id);
      expect(user.nik).toBe(userData.nik);
      expect(user.name).toBe(userData.name);
      expect(user.tempat_lahir).toBe(userData.tempat_lahir);
      expect(user.tanggal_lahir).toBe(userData.tanggal_lahir);
      expect(user.golongan_darah).toBe(userData.golongan_darah);
      expect(user.phone).toBe(userData.phone);
      expect(user.created_at).toBeDefined();
      expect(user.updated_at).toBeDefined();
    });

    it('should create a user without telegram_id (child)', async () => {
      const userData = {
        name: 'Jane Doe',
        tanggal_lahir: '2015-05-20',
      };

      const user = await UserModel.create(userData);

      expect(user.id).toBeDefined();
      expect(user.telegram_id).toBeNull();
      expect(user.nik).toBeNull();
      expect(user.name).toBe(userData.name);
    });

    it('should throw error when creating user with duplicate telegram_id', async () => {
      const userData = {
        telegram_id: '123456',
        name: 'User One',
      };

      await UserModel.create(userData);

      await expect(
        UserModel.create({
          telegram_id: '123456',
          name: 'User Two',
        })
      ).rejects.toThrow();
    });

    it('should throw error when creating user with duplicate NIK', async () => {
      const userData = {
        nik: '3201234567890123',
        name: 'User One',
      };

      await UserModel.create(userData);

      await expect(
        UserModel.create({
          nik: '3201234567890123',
          name: 'User Two',
        })
      ).rejects.toThrow();
    });

    it('should validate NIK is required for users 16+ years old', async () => {
      const userData = {
        name: 'Adult User',
        tanggal_lahir: '2000-01-01', // 26 years old
        telegram_id: '789012',
      };

      await expect(UserModel.create(userData)).rejects.toThrow(/NIK is required/i);
    });

    it('should allow missing NIK for users under 16 years old', async () => {
      const today = new Date();
      const birthDate = new Date(today.getFullYear() - 10, today.getMonth(), today.getDate());
      const dateString = birthDate.toISOString().split('T')[0];

      const userData = {
        name: 'Child User',
        tanggal_lahir: dateString,
      };

      const user = await UserModel.create(userData);
      expect(user.id).toBeDefined();
      expect(user.nik).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const userData = {
        telegram_id: '123456',
        nik: '3201234567890123',
        name: 'John Doe',
      };

      const created = await UserModel.create(userData);
      const found = await UserModel.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.name).toBe(userData.name);
    });

    it('should return null for non-existent id', async () => {
      const found = await UserModel.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('findByTelegramId', () => {
    it('should find user by telegram_id', async () => {
      const userData = {
        telegram_id: '123456',
        name: 'John Doe',
        nik: '3201234567890123',
      };

      await UserModel.create(userData);
      const found = await UserModel.findByTelegramId('123456');

      expect(found).not.toBeNull();
      expect(found?.telegram_id).toBe(userData.telegram_id);
      expect(found?.name).toBe(userData.name);
    });

    it('should return null for non-existent telegram_id', async () => {
      const found = await UserModel.findByTelegramId('nonexistent');
      expect(found).toBeNull();
    });
  });

  describe('findByNIK', () => {
    it('should find user by NIK', async () => {
      const userData = {
        nik: '3201234567890123',
        name: 'John Doe',
        tanggal_lahir: '1990-01-01',
      };

      await UserModel.create(userData);
      const found = await UserModel.findByNIK('3201234567890123');

      expect(found).not.toBeNull();
      expect(found?.nik).toBe(userData.nik);
      expect(found?.name).toBe(userData.name);
    });

    it('should return null for non-existent NIK', async () => {
      const found = await UserModel.findByNIK('9999999999999999');
      expect(found).toBeNull();
    });
  });

  describe('update', () => {
    it('should update user data', async () => {
      const userData = {
        telegram_id: '123456',
        nik: '3201234567890123',
        name: 'John Doe',
        tanggal_lahir: '1990-01-01',
      };

      const user = await UserModel.create(userData);

      const updatedData = {
        name: 'John Updated',
        phone: '081234567890',
        golongan_darah: 'B+' as const,
      };

      const updated = await UserModel.update(user.id, updatedData);

      expect(updated).not.toBeNull();
      expect(updated?.name).toBe(updatedData.name);
      expect(updated?.phone).toBe(updatedData.phone);
      expect(updated?.golongan_darah).toBe(updatedData.golongan_darah);
      expect(updated?.nik).toBe(userData.nik); // Should remain unchanged
    });

    it('should validate NIK requirement when updating birth date', async () => {
      const userData = {
        name: 'User',
        tanggal_lahir: '2015-01-01', // Child
      };

      const user = await UserModel.create(userData);

      // Try to update to adult age without NIK
      await expect(
        UserModel.update(user.id, {
          tanggal_lahir: '1990-01-01', // Now adult
        })
      ).rejects.toThrow(/NIK is required/i);
    });

    it('should return null when updating non-existent user', async () => {
      const updated = await UserModel.update(99999, { name: 'New Name' });
      expect(updated).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete user', async () => {
      const userData = {
        telegram_id: '123456',
        name: 'John Doe',
        nik: '3201234567890123',
        tanggal_lahir: '1990-01-01',
      };

      const user = await UserModel.create(userData);
      const deleted = await UserModel.delete(user.id);

      expect(deleted).toBe(true);

      const found = await UserModel.findById(user.id);
      expect(found).toBeNull();
    });

    it('should return false when deleting non-existent user', async () => {
      const deleted = await UserModel.delete(99999);
      expect(deleted).toBe(false);
    });
  });

  describe('findAll', () => {
    it('should find all users', async () => {
      await UserModel.create({
        telegram_id: '111',
        name: 'User 1',
        nik: '1111111111111111',
        tanggal_lahir: '1990-01-01',
      });

      await UserModel.create({
        telegram_id: '222',
        name: 'User 2',
        nik: '2222222222222222',
        tanggal_lahir: '1991-01-01',
      });

      const users = await UserModel.findAll();

      expect(users).toHaveLength(2);
      expect(users[0].name).toBeDefined();
      expect(users[1].name).toBeDefined();
    });

    it('should return empty array when no users exist', async () => {
      const users = await UserModel.findAll();
      expect(users).toHaveLength(0);
    });
  });
});
