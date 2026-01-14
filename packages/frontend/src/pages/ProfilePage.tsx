import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/user.service';
import type { User, UpdateUserDto } from '@telegram-kk/shared';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Loading } from '../components/common/Loading';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export function ProfilePage() {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<UpdateUserDto>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (authUser) {
      loadUser();
    }
  }, [authUser]);

  const loadUser = async () => {
    try {
      setIsLoading(true);
      const userData = await userService.getById(authUser!.id);
      setUser(userData);
      setFormData({
        name: userData.name,
        nik: userData.nik || undefined,
        tempat_lahir: userData.tempat_lahir || undefined,
        tanggal_lahir: userData.tanggal_lahir || undefined,
        golongan_darah: userData.golongan_darah || undefined,
        phone: userData.phone || undefined,
      });
    } catch (err) {
      setError('Gagal memuat data profil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError('');
      const updated = await userService.update(authUser!.id, formData);
      setUser(updated);
      setIsEditing(false);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal menyimpan data');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <Loading message="Memuat profil..." />;
  }

  if (!user) {
    return (
      <Card>
        <p className="text-center text-gray-600">Data profil tidak ditemukan</p>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card title="Profil Saya">
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {!isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600">Nama</label>
              <p className="font-medium">{user.name}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">NIK</label>
              <p className="font-medium">{user.nik || '-'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">Tempat Lahir</label>
              <p className="font-medium">{user.tempat_lahir || '-'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">Tanggal Lahir</label>
              <p className="font-medium">{user.tanggal_lahir || '-'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">Golongan Darah</label>
              <p className="font-medium">{user.golongan_darah || '-'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">Telepon</label>
              <p className="font-medium">{user.phone || '-'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-600">Telegram ID</label>
              <p className="font-medium">{user.telegram_id || '-'}</p>
            </div>

            <Button onClick={() => setIsEditing(true)} fullWidth>
              Edit Profil
            </Button>
          </div>
        ) : (
          <div>
            <Input
              label="Nama"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <Input
              label="NIK"
              value={formData.nik || ''}
              onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
              placeholder="16 digit"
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

            <div className="flex gap-2">
              <Button onClick={handleSave} fullWidth isLoading={isSaving}>
                Simpan
              </Button>
              <Button
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                variant="secondary"
                fullWidth
              >
                Batal
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
