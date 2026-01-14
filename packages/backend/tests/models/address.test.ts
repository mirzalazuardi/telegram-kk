import { AddressModel } from '../../src/models/address.model';
import { initDatabase, closeDatabase } from '../../src/config/database';
import { runMigrations } from '../../src/database/migrate';

describe('AddressModel', () => {
  beforeAll(async () => {
    initDatabase();
    await runMigrations();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  afterEach(async () => {
    const db = await import('../../src/config/database');
    await db.getDatabase().execute('DELETE FROM addresses');
  });

  describe('create', () => {
    it('should create an address with all fields', async () => {
      const addressData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        rt: '001',
        rw: '002',
        street_address: 'Jl. Dago No. 123',
        postal_code: '40135',
      };

      const address = await AddressModel.create(addressData);

      expect(address.id).toBeDefined();
      expect(address.province).toBe(addressData.province);
      expect(address.city).toBe(addressData.city);
      expect(address.district).toBe(addressData.district);
      expect(address.sub_district).toBe(addressData.sub_district);
      expect(address.rt).toBe(addressData.rt);
      expect(address.rw).toBe(addressData.rw);
      expect(address.street_address).toBe(addressData.street_address);
      expect(address.postal_code).toBe(addressData.postal_code);
      expect(address.created_at).toBeDefined();
      expect(address.updated_at).toBeDefined();
    });

    it('should create an address without optional fields', async () => {
      const addressData = {
        province: 'DKI Jakarta',
        city: 'Jakarta Pusat',
        district: 'Gambir',
        sub_district: 'Petojo Utara',
        street_address: 'Jl. Medan Merdeka Utara No. 1',
      };

      const address = await AddressModel.create(addressData);

      expect(address.id).toBeDefined();
      expect(address.province).toBe(addressData.province);
      expect(address.rt).toBeNull();
      expect(address.rw).toBeNull();
      expect(address.postal_code).toBeNull();
    });

    it('should enforce unique constraint on address components', async () => {
      const addressData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        rt: '001',
        rw: '002',
        street_address: 'Jl. Dago No. 123',
      };

      await AddressModel.create(addressData);

      // Try to create duplicate
      await expect(AddressModel.create(addressData)).rejects.toThrow();
    });

    it('should allow same street in different RT/RW', async () => {
      const baseData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago No. 123',
      };

      const address1 = await AddressModel.create({
        ...baseData,
        rt: '001',
        rw: '002',
      });

      const address2 = await AddressModel.create({
        ...baseData,
        rt: '003',
        rw: '004',
      });

      expect(address1.id).not.toBe(address2.id);
      expect(address1.rt).toBe('001');
      expect(address2.rt).toBe('003');
    });
  });

  describe('findById', () => {
    it('should find address by id', async () => {
      const addressData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago No. 123',
      };

      const created = await AddressModel.create(addressData);
      const found = await AddressModel.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.street_address).toBe(addressData.street_address);
    });

    it('should return null for non-existent id', async () => {
      const found = await AddressModel.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('update', () => {
    it('should update address fields', async () => {
      const addressData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago No. 123',
      };

      const address = await AddressModel.create(addressData);

      const updatedData = {
        rt: '005',
        rw: '010',
        postal_code: '40135',
      };

      const updated = await AddressModel.update(address.id, updatedData);

      expect(updated).not.toBeNull();
      expect(updated?.rt).toBe(updatedData.rt);
      expect(updated?.rw).toBe(updatedData.rw);
      expect(updated?.postal_code).toBe(updatedData.postal_code);
      expect(updated?.street_address).toBe(addressData.street_address);
    });

    it('should return null when updating non-existent address', async () => {
      const updated = await AddressModel.update(99999, { postal_code: '12345' });
      expect(updated).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete address', async () => {
      const addressData = {
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago No. 123',
      };

      const address = await AddressModel.create(addressData);
      const deleted = await AddressModel.delete(address.id);

      expect(deleted).toBe(true);

      const found = await AddressModel.findById(address.id);
      expect(found).toBeNull();
    });

    it('should return false when deleting non-existent address', async () => {
      const deleted = await AddressModel.delete(99999);
      expect(deleted).toBe(false);
    });
  });

  describe('findAll', () => {
    it('should find all addresses', async () => {
      await AddressModel.create({
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago No. 1',
      });

      await AddressModel.create({
        province: 'DKI Jakarta',
        city: 'Jakarta Pusat',
        district: 'Gambir',
        sub_district: 'Petojo',
        street_address: 'Jl. Medan Merdeka No. 1',
      });

      const addresses = await AddressModel.findAll();

      expect(addresses).toHaveLength(2);
    });

    it('should return empty array when no addresses exist', async () => {
      const addresses = await AddressModel.findAll();
      expect(addresses).toHaveLength(0);
    });
  });

  describe('search', () => {
    beforeEach(async () => {
      await AddressModel.create({
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Coblong',
        sub_district: 'Dago',
        street_address: 'Jl. Dago Pakar No. 123',
      });

      await AddressModel.create({
        province: 'Jawa Barat',
        city: 'Bandung',
        district: 'Cicendo',
        sub_district: 'Pasirkaliki',
        street_address: 'Jl. Pasirkaliki No. 456',
      });

      await AddressModel.create({
        province: 'DKI Jakarta',
        city: 'Jakarta Pusat',
        district: 'Gambir',
        sub_district: 'Petojo',
        street_address: 'Jl. Medan Merdeka No. 1',
      });
    });

    it('should search addresses by city', async () => {
      const results = await AddressModel.search('Bandung');
      expect(results.length).toBeGreaterThanOrEqual(2);
      expect(results.every(a => a.city.includes('Bandung'))).toBe(true);
    });

    it('should search addresses by street name', async () => {
      const results = await AddressModel.search('Dago');
      expect(results.length).toBeGreaterThanOrEqual(1);
      expect(results[0].street_address).toContain('Dago');
    });

    it('should return empty array for no matches', async () => {
      const results = await AddressModel.search('NonExistent');
      expect(results).toHaveLength(0);
    });
  });
});
