import { FamilyCardModel } from '../../src/models/family-card.model';
import { FamilyMemberModel } from '../../src/models/family-member.model';
import { UserModel } from '../../src/models/user.model';
import { AddressModel } from '../../src/models/address.model';
import { initDatabase, closeDatabase } from '../../src/config/database';
import { runMigrations } from '../../src/database/migrate';

describe('FamilyCardModel', () => {
  let address1Id: number;
  let userWithTelegram1Id: number;
  let userWithTelegram2Id: number;
  let userWithoutTelegramId: number;

  beforeAll(async () => {
    initDatabase();
    await runMigrations();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    // Create test address
    const address = await AddressModel.create({
      province: 'Jawa Barat',
      city: 'Bandung',
      district: 'Coblong',
      sub_district: 'Dago',
      street_address: 'Jl. Dago No. 123',
    });
    address1Id = address.id;

    // Create users with and without telegram
    const user1 = await UserModel.create({
      telegram_id: '111111',
      nik: '1111111111111111',
      name: 'Father',
      tanggal_lahir: '1985-01-01',
    });
    userWithTelegram1Id = user1.id;

    const user2 = await UserModel.create({
      telegram_id: '222222',
      nik: '2222222222222222',
      name: 'Mother',
      tanggal_lahir: '1987-01-01',
    });
    userWithTelegram2Id = user2.id;

    const user3 = await UserModel.create({
      name: 'Child',
      tanggal_lahir: '2015-01-01',
    });
    userWithoutTelegramId = user3.id;
  });

  afterEach(async () => {
    const db = await import('../../src/config/database');
    await db.getDatabase().execute('DELETE FROM family_members');
    await db.getDatabase().execute('DELETE FROM family_cards');
    await db.getDatabase().execute('DELETE FROM users');
    await db.getDatabase().execute('DELETE FROM addresses');
  });

  describe('create', () => {
    it('should create family card with members', async () => {
      const familyCardData = {
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        head_of_family_id: userWithTelegram1Id,
        created_by: '111111',
      };

      const familyCard = await FamilyCardModel.create(familyCardData);

      expect(familyCard.id).toBeDefined();
      expect(familyCard.nomor_kk).toBe(familyCardData.nomor_kk);
      expect(familyCard.address_id).toBe(address1Id);
      expect(familyCard.head_of_family_id).toBe(userWithTelegram1Id);
      expect(familyCard.created_by).toBe('111111');
    });

    it('should throw error for duplicate nomor_kk', async () => {
      const familyCardData = {
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      };

      await FamilyCardModel.create(familyCardData);

      await expect(
        FamilyCardModel.create(familyCardData)
      ).rejects.toThrow();
    });
  });

  describe('telegram_id validation', () => {
    it('should validate at least one member has telegram_id when adding members', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      // Add member with telegram
      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram1Id,
        relationship_type: 'ayah',
      });

      // Add member without telegram - should work
      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithoutTelegramId,
        relationship_type: 'anak',
      });

      const members = await FamilyMemberModel.findByFamilyCard(familyCard.id);
      expect(members).toHaveLength(2);
    });

    it('should throw error when removing last member with telegram_id', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      // Add one member with telegram
      const member1 = await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram1Id,
        relationship_type: 'ayah',
      });

      // Add member without telegram
      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithoutTelegramId,
        relationship_type: 'anak',
      });

      // Try to remove the only member with telegram
      await expect(
        FamilyMemberModel.removeMember(member1.id)
      ).rejects.toThrow(/at least one member with Telegram account/i);
    });

    it('should allow removing member with telegram when others with telegram exist', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      // Add two members with telegram
      const member1 = await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram1Id,
        relationship_type: 'ayah',
      });

      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram2Id,
        relationship_type: 'ibu',
      });

      // Remove one member with telegram - should work
      const removed = await FamilyMemberModel.removeMember(member1.id);
      expect(removed).toBe(true);

      const members = await FamilyMemberModel.findByFamilyCard(familyCard.id);
      expect(members).toHaveLength(1);
    });
  });

  describe('findById', () => {
    it('should find family card by id', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      const found = await FamilyCardModel.findById(familyCard.id);

      expect(found).not.toBeNull();
      expect(found?.nomor_kk).toBe('3201234567890001');
    });

    it('should return null for non-existent id', async () => {
      const found = await FamilyCardModel.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('findByNomorKK', () => {
    it('should find family card by nomor_kk', async () => {
      await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      const found = await FamilyCardModel.findByNomorKK('3201234567890001');

      expect(found).not.toBeNull();
      expect(found?.nomor_kk).toBe('3201234567890001');
    });
  });

  describe('findByAddress', () => {
    it('should find all family cards for an address', async () => {
      await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      await FamilyCardModel.create({
        nomor_kk: '3201234567890002',
        address_id: address1Id,
        created_by: '111111',
      });

      const familyCards = await FamilyCardModel.findByAddress(address1Id);

      expect(familyCards).toHaveLength(2);
    });
  });

  describe('update', () => {
    it('should update family card', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      const updated = await FamilyCardModel.update(familyCard.id, {
        head_of_family_id: userWithTelegram1Id,
      });

      expect(updated?.head_of_family_id).toBe(userWithTelegram1Id);
    });
  });

  describe('delete', () => {
    it('should delete family card and cascade delete members', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram1Id,
        relationship_type: 'ayah',
      });

      const deleted = await FamilyCardModel.delete(familyCard.id);
      expect(deleted).toBe(true);

      const members = await FamilyMemberModel.findByFamilyCard(familyCard.id);
      expect(members).toHaveLength(0);
    });
  });

  describe('access control', () => {
    it('should check if user can manage family card', async () => {
      const familyCard = await FamilyCardModel.create({
        nomor_kk: '3201234567890001',
        address_id: address1Id,
        created_by: '111111',
      });

      // Add member with telegram
      await FamilyMemberModel.addMember({
        family_card_id: familyCard.id,
        user_id: userWithTelegram1Id,
        relationship_type: 'ayah',
      });

      // User with telegram in this KK can manage
      const canManage = await FamilyCardModel.canUserManage(familyCard.id, userWithTelegram1Id);
      expect(canManage).toBe(true);

      // User without telegram cannot manage
      const cannotManage = await FamilyCardModel.canUserManage(familyCard.id, userWithoutTelegramId);
      expect(cannotManage).toBe(false);

      // User not in this KK cannot manage
      const notMember = await FamilyCardModel.canUserManage(familyCard.id, userWithTelegram2Id);
      expect(notMember).toBe(false);
    });
  });
});
