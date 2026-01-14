import { useState, useEffect } from 'react';
import { addressService } from '../../services/address.service';
import type { Address, CreateAddressDto } from '@telegram-kk/shared';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Loading } from '../../components/common/Loading';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export function AdminAddressesPage() {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<CreateAddressDto>({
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
    if (!authUser?.isAdmin) {
      navigate('/');
      return;
    }
    loadAddresses();
  }, [authUser, navigate]);

  const loadAddresses = async () => {
    try {
      setIsLoading(true);
      const data = await addressService.getAll();
      setAddresses(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal memuat data alamat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingAddress(null);
    setFormData({
      province: '',
      city: '',
      district: '',
      sub_district: '',
      rt: '',
      rw: '',
      street_address: '',
      postal_code: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      province: address.province,
      city: address.city,
      district: address.district,
      sub_district: address.sub_district,
      rt: address.rt || '',
      rw: address.rw || '',
      street_address: address.street_address,
      postal_code: address.postal_code || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus alamat ini? Ini akan mempengaruhi kartu keluarga yang menggunakan alamat ini.')) {
      return;
    }

    try {
      await addressService.delete(id);
      setAddresses(addresses.filter(a => a.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menghapus alamat');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        const updated = await addressService.update(editingAddress.id!, formData);
        setAddresses(addresses.map(a => a.id === updated.id ? updated : a));
      } else {
        const created = await addressService.create(formData);
        setAddresses([...addresses, created]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menyimpan alamat');
    }
  };

  const filteredAddresses = addresses.filter(addr =>
    addr.street_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addr.sub_district.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addr.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addr.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    addr.province.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <Loading message="Memuat data alamat..." />;
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Alamat</h1>
        <Button onClick={handleAdd}>
          Tambah Alamat
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <Card>
        <div className="mb-4">
          <Input
            placeholder="Cari alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredAddresses.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Tidak ada alamat ditemukan
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAddresses.map((address) => (
              <div
                key={address.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
              >
                <div className="space-y-2">
                  <div>
                    <p className="font-medium">{address.street_address}</p>
                    <p className="text-sm text-gray-600">
                      RT {address.rt}/RW {address.rw}
                    </p>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>{address.sub_district}, {address.district}</p>
                    <p>{address.city}, {address.province}</p>
                    {address.postal_code && <p>Kode Pos: {address.postal_code}</p>}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() => handleEdit(address)}
                      variant="secondary"
                      className="text-sm"
                      fullWidth
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDelete(address.id!)}
                      variant="secondary"
                      className="text-sm"
                      fullWidth
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAddress ? 'Edit Alamat' : 'Tambah Alamat'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Provinsi"
            value={formData.province}
            onChange={(e) => setFormData({ ...formData, province: e.target.value })}
            required
          />

          <Input
            label="Kota/Kabupaten"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            required
          />

          <Input
            label="Kecamatan"
            value={formData.district}
            onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            required
          />

          <Input
            label="Kelurahan/Desa"
            value={formData.sub_district}
            onChange={(e) => setFormData({ ...formData, sub_district: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="RT"
              value={formData.rt}
              onChange={(e) => setFormData({ ...formData, rt: e.target.value })}
              required
              maxLength={3}
            />

            <Input
              label="RW"
              value={formData.rw}
              onChange={(e) => setFormData({ ...formData, rw: e.target.value })}
              required
              maxLength={3}
            />
          </div>

          <Input
            label="Alamat Jalan"
            value={formData.street_address}
            onChange={(e) => setFormData({ ...formData, street_address: e.target.value })}
            required
          />

          <Input
            label="Kode Pos"
            value={formData.postal_code}
            onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
            maxLength={5}
          />

          <div className="flex gap-2 pt-4">
            <Button type="submit" fullWidth>
              {editingAddress ? 'Update' : 'Tambah'}
            </Button>
            <Button
              type="button"
              onClick={() => setIsModalOpen(false)}
              variant="secondary"
              fullWidth
            >
              Batal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
