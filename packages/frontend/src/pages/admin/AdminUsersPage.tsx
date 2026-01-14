import { useState, useEffect } from 'react';
import { userService } from '../../services/user.service';
import { User, CreateUserDto, BLOOD_TYPES } from '@telegram-kk/shared';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Loading } from '../../components/common/Loading';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export function AdminUsersPage() {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<CreateUserDto>({
    telegram_id: '',
    name: '',
    nik: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    golongan_darah: '',
    phone: '',
  });

  useEffect(() => {
    if (!authUser?.isAdmin) {
      navigate('/');
      return;
    }
    loadUsers();
  }, [authUser, navigate]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const data = await userService.getAll();
      setUsers(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal memuat data pengguna');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    setFormData({
      telegram_id: '',
      name: '',
      nik: '',
      tempat_lahir: '',
      tanggal_lahir: '',
      golongan_darah: '',
      phone: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      telegram_id: user.telegram_id || '',
      name: user.name,
      nik: user.nik || '',
      tempat_lahir: user.tempat_lahir || '',
      tanggal_lahir: user.tanggal_lahir || '',
      golongan_darah: user.golongan_darah || '',
      phone: user.phone || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) {
      return;
    }

    try {
      await userService.delete(id);
      setUsers(users.filter(u => u.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menghapus pengguna');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const updated = await userService.update(editingUser.id!, formData);
        setUsers(users.map(u => u.id === updated.id ? updated : u));
      } else {
        const created = await userService.create(formData);
        setUsers([...users, created]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menyimpan pengguna');
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.nik?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.telegram_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <Loading message="Memuat data pengguna..." />;
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Pengguna</h1>
        <Button onClick={handleAdd}>
          Tambah Pengguna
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
            placeholder="Cari pengguna (nama, NIK, Telegram ID)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Nama</th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">NIK</th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Telegram ID</th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Telepon</th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium">{user.name}</div>
                      {user.isAdmin && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                          Admin
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">{user.nik || '-'}</td>
                  <td className="px-4 py-3 text-sm">
                    {user.telegram_id ? (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                        {user.telegram_id}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEdit(user)}
                        variant="secondary"
                        className="text-sm"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => handleDelete(user.id!)}
                        variant="secondary"
                        className="text-sm"
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Tidak ada pengguna ditemukan
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Lengkap"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Input
            label="Telegram ID"
            value={formData.telegram_id || ''}
            onChange={(e) => setFormData({ ...formData, telegram_id: e.target.value })}
            placeholder="Opsional"
          />

          <Input
            label="NIK"
            value={formData.nik || ''}
            onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
            placeholder="16 digit (wajib untuk usia 16+ tahun)"
            maxLength={16}
          />

          <Input
            label="Tempat Lahir"
            value={formData.tempat_lahir || ''}
            onChange={(e) => setFormData({ ...formData, tempat_lahir: e.target.value })}
          />

          <Input
            label="Tanggal Lahir"
            type="date"
            value={formData.tanggal_lahir || ''}
            onChange={(e) => setFormData({ ...formData, tanggal_lahir: e.target.value })}
          />

          <Select
            label="Golongan Darah"
            value={formData.golongan_darah || ''}
            onChange={(e) => setFormData({ ...formData, golongan_darah: e.target.value as any })}
          >
            <option value="">Pilih Golongan Darah</option>
            {BLOOD_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>

          <Input
            label="Telepon"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="08xxxxxxxxxx"
          />

          <div className="flex gap-2 pt-4">
            <Button type="submit" fullWidth>
              {editingUser ? 'Update' : 'Tambah'}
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
