import { useState, useEffect } from 'react';
import { familyCardService } from '../../services/family-card.service';
import { userService } from '../../services/user.service';
import type { FamilyMember, User } from '@telegram-kk/shared';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

interface FamilyMemberFormProps {
  familyCardId: number;
  member?: FamilyMember | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const RELATIONSHIP_TYPES = ['ayah', 'ibu', 'anak', 'mertua', 'saudara'];

export function FamilyMemberForm({ familyCardId, member, onSuccess, onCancel }: FamilyMemberFormProps) {
  const [mode, setMode] = useState<'select' | 'create'>('select');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    user_id: member?.user_id || 0,
    relationship_type: member?.relationship_type || 'anak',
    relationship_subtype: member?.relationship_subtype || undefined,
    order_index: member?.order_index || 0,
  });

  const [newUserData, setNewUserData] = useState({
    name: '',
    nik: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    golongan_darah: undefined as string | undefined,
    phone: '',
    ayah_kandung_id: undefined as number | undefined,
    ibu_kandung_id: undefined as number | undefined,
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let userId = formData.user_id;

      // Create new user if in create mode
      if (mode === 'create') {
        const newUser = await userService.create({
          name: newUserData.name,
          telegram_id: undefined,
          nik: newUserData.nik || undefined,
          tempat_lahir: newUserData.tempat_lahir || undefined,
          tanggal_lahir: newUserData.tanggal_lahir || undefined,
          golongan_darah: newUserData.golongan_darah as any,
          phone: newUserData.phone || undefined,
          ayah_kandung_id: newUserData.ayah_kandung_id,
          ibu_kandung_id: newUserData.ibu_kandung_id,
        });
        userId = newUser.id;
      }

      if (!userId) {
        setError('Silakan pilih atau buat user terlebih dahulu');
        setIsLoading(false);
        return;
      }

      if (member) {
        // Update existing member
        await familyCardService.updateMember(familyCardId, member.id!, {
          relationship_type: formData.relationship_type as any,
          relationship_subtype: formData.relationship_subtype,
          order_index: formData.order_index,
        });
      } else {
        // Add new member
        await familyCardService.addMember(familyCardId, {
          user_id: userId,
          relationship_type: formData.relationship_type as any,
          relationship_subtype: formData.relationship_subtype,
          order_index: formData.order_index,
        });
      }

      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal menyimpan anggota keluarga');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {!member && (
        <div className="flex gap-2 mb-4">
          <Button
            type="button"
            variant={mode === 'select' ? 'primary' : 'secondary'}
            onClick={() => setMode('select')}
            fullWidth
          >
            Pilih User Existing
          </Button>
          <Button
            type="button"
            variant={mode === 'create' ? 'primary' : 'secondary'}
            onClick={() => setMode('create')}
            fullWidth
          >
            Buat User Baru
          </Button>
        </div>
      )}

      {mode === 'select' ? (
        <Select
          label="Pilih User"
          value={formData.user_id || ''}
          onChange={(e) => setFormData({ ...formData, user_id: parseInt(e.target.value) })}
          required
          disabled={!!member}
        >
          <option value="">Pilih User</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name} {user.nik ? `(${user.nik})` : ''}
            </option>
          ))}
        </Select>
      ) : (
        <>
          <Input
            label="Nama Lengkap"
            value={newUserData.name}
            onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
            required
          />

          <Input
            label="NIK"
            value={newUserData.nik}
            onChange={(e) => setNewUserData({ ...newUserData, nik: e.target.value })}
            placeholder="16 digit (wajib untuk usia 16+ tahun)"
            maxLength={16}
          />

          <Input
            label="Tempat Lahir"
            value={newUserData.tempat_lahir}
            onChange={(e) => setNewUserData({ ...newUserData, tempat_lahir: e.target.value })}
          />

          <Input
            label="Tanggal Lahir"
            type="date"
            value={newUserData.tanggal_lahir}
            onChange={(e) => setNewUserData({ ...newUserData, tanggal_lahir: e.target.value })}
          />

          <Select
            label="Golongan Darah"
            value={newUserData.golongan_darah}
            onChange={(e) => setNewUserData({ ...newUserData, golongan_darah: e.target.value })}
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
            value={newUserData.phone}
            onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
            placeholder="08xxxxxxxxxx"
          />

          <Select
            label="Ayah Kandung"
            value={newUserData.ayah_kandung_id || ''}
            onChange={(e) => setNewUserData({
              ...newUserData,
              ayah_kandung_id: e.target.value ? parseInt(e.target.value) : undefined
            })}
          >
            <option value="">Pilih Ayah Kandung</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>

          <Select
            label="Ibu Kandung"
            value={newUserData.ibu_kandung_id || ''}
            onChange={(e) => setNewUserData({
              ...newUserData,
              ibu_kandung_id: e.target.value ? parseInt(e.target.value) : undefined
            })}
          >
            <option value="">Pilih Ibu Kandung</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </>
      )}

      <Select
        label="Hubungan Keluarga"
        value={formData.relationship_type}
        onChange={(e) => setFormData({ ...formData, relationship_type: e.target.value as any })}
        required
      >
        {RELATIONSHIP_TYPES.map((type) => (
          <option key={type} value={type}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </option>
        ))}
      </Select>

      <Input
        label="Keterangan Hubungan"
        value={formData.relationship_subtype || ''}
        onChange={(e) => setFormData({ ...formData, relationship_subtype: e.target.value })}
        placeholder="Contoh: kandung, tiri, angkat"
      />

      <Input
        label="Urutan"
        type="number"
        value={formData.order_index}
        onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
        min="0"
      />

      <div className="flex gap-2 pt-4">
        <Button type="submit" fullWidth isLoading={isLoading}>
          {member ? 'Update' : 'Tambah'} Anggota
        </Button>
        <Button type="button" onClick={onCancel} variant="secondary" fullWidth>
          Batal
        </Button>
      </div>
    </form>
  );
}
