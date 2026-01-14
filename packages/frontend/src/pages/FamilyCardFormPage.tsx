import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { familyCardService } from '../services/family-card.service';
import { addressService } from '../services/address.service';
import { userService } from '../services/user.service';
import { Address, User, CreateFamilyCardDto } from '@telegram-kk/shared';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';

export function FamilyCardFormPage() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [formData, setFormData] = useState<CreateFamilyCardDto>({
    nomor_kk: '',
    address_id: undefined,
    head_of_family_id: undefined,
  });

  const [newAddress, setNewAddress] = useState({
    province: '',
    city: '',
    district: '',
    sub_district: '',
    rt: '',
    rw: '',
    street_address: '',
    postal_code: '',
  });

  useEffect(() => {
    loadAddresses();
    loadUsers();
  }, []);

  const loadAddresses = async () => {
    try {
      const data = await addressService.getAll();
      setAddresses(data);
    } catch (err) {
      console.error('Failed to load addresses:', err);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleCreateAddress = async () => {
    try {
      const created = await addressService.create(newAddress);
      setAddresses([...addresses, created]);
      setFormData({ ...formData, address_id: created.id });
      setShowAddressModal(false);
      setNewAddress({
        province: '',
        city: '',
        district: '',
        sub_district: '',
        rt: '',
        rw: '',
        street_address: '',
        postal_code: '',
      });
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal membuat alamat');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const created = await familyCardService.create(formData);
      navigate(`/family-cards/${created.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal membuat kartu keluarga');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Card title="Buat Kartu Keluarga Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
            <p className="font-semibold mb-1">Penting:</p>
            <p>Setelah membuat kartu keluarga, pastikan minimal satu anggota memiliki akun Telegram untuk dapat mengelola kartu keluarga.</p>
          </div>

          <Input
            label="Nomor Kartu Keluarga"
            value={formData.nomor_kk}
            onChange={(e) => setFormData({ ...formData, nomor_kk: e.target.value })}
            required
            placeholder="16 digit"
            maxLength={16}
          />

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Alamat <span className="text-red-500">*</span>
              </label>
              <Button
                type="button"
                onClick={() => setShowAddressModal(true)}
                variant="secondary"
                className="text-sm"
              >
                Buat Alamat Baru
              </Button>
            </div>
            <Select
              value={formData.address_id || ''}
              onChange={(e) => setFormData({ ...formData, address_id: parseInt(e.target.value) })}
              required
            >
              <option value="">Pilih Alamat</option>
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.street_address}, RT {addr.rt}/RW {addr.rw}, {addr.sub_district}, {addr.city}
                </option>
              ))}
            </Select>
          </div>

          <Select
            label="Kepala Keluarga"
            value={formData.head_of_family_id || ''}
            onChange={(e) => setFormData({
              ...formData,
              head_of_family_id: e.target.value ? parseInt(e.target.value) : undefined
            })}
          >
            <option value="">Pilih Kepala Keluarga (Opsional)</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} {user.nik ? `(${user.nik})` : ''}
              </option>
            ))}
          </Select>

          <div className="flex gap-2 pt-4">
            <Button type="submit" fullWidth isLoading={isLoading}>
              Buat Kartu Keluarga
            </Button>
            <Button
              type="button"
              onClick={() => navigate('/family-cards')}
              variant="secondary"
              fullWidth
            >
              Batal
            </Button>
          </div>
        </form>
      </Card>

      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="Buat Alamat Baru"
      >
        <div className="space-y-4">
          <Input
            label="Provinsi"
            value={newAddress.province}
            onChange={(e) => setNewAddress({ ...newAddress, province: e.target.value })}
            required
          />

          <Input
            label="Kota/Kabupaten"
            value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
            required
          />

          <Input
            label="Kecamatan"
            value={newAddress.district}
            onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
            required
          />

          <Input
            label="Kelurahan/Desa"
            value={newAddress.sub_district}
            onChange={(e) => setNewAddress({ ...newAddress, sub_district: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="RT"
              value={newAddress.rt}
              onChange={(e) => setNewAddress({ ...newAddress, rt: e.target.value })}
              required
              maxLength={3}
            />

            <Input
              label="RW"
              value={newAddress.rw}
              onChange={(e) => setNewAddress({ ...newAddress, rw: e.target.value })}
              required
              maxLength={3}
            />
          </div>

          <Input
            label="Alamat Jalan"
            value={newAddress.street_address}
            onChange={(e) => setNewAddress({ ...newAddress, street_address: e.target.value })}
            required
          />

          <Input
            label="Kode Pos"
            value={newAddress.postal_code}
            onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })}
            maxLength={5}
          />

          <div className="flex gap-2">
            <Button onClick={handleCreateAddress} fullWidth>
              Simpan Alamat
            </Button>
            <Button
              onClick={() => setShowAddressModal(false)}
              variant="secondary"
              fullWidth
            >
              Batal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
