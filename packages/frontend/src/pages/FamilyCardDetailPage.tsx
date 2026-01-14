import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { familyCardService } from '../services/family-card.service';
import type { FamilyCardWithDetails, FamilyMemberWithUser, FamilyMember } from '@telegram-kk/shared';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { Modal } from '../components/common/Modal';
import { FamilyMemberForm } from '../components/family/FamilyMemberForm';

export function FamilyCardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [familyCard, setFamilyCard] = useState<FamilyCardWithDetails | null>(null);
  const [members, setMembers] = useState<FamilyMemberWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);

  useEffect(() => {
    if (id) {
      loadFamilyCard();
      loadMembers();
    }
  }, [id]);

  const loadFamilyCard = async () => {
    try {
      setIsLoading(true);
      const data = await familyCardService.getById(parseInt(id!));
      setFamilyCard(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal memuat data kartu keluarga');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMembers = async () => {
    try {
      const data = await familyCardService.getMembers(parseInt(id!));
      setMembers(data);
    } catch (err: any) {
      console.error('Failed to load members:', err);
    }
  };

  const handleAddMember = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const handleEditMember = (member: FamilyMember) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleDeleteMember = async (memberId: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus anggota keluarga ini?')) {
      return;
    }

    try {
      await familyCardService.removeMember(parseInt(id!), memberId);
      setMembers(members.filter(m => m.id !== memberId));
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menghapus anggota keluarga');
    }
  };

  const handleMemberSaved = () => {
    setIsModalOpen(false);
    setEditingMember(null);
    loadMembers();
  };

  if (isLoading) {
    return <Loading message="Memuat data kartu keluarga..." />;
  }

  if (!familyCard) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <Card>
          <p className="text-center text-gray-600">Kartu keluarga tidak ditemukan</p>
          <div className="mt-4 text-center">
            <Button onClick={() => navigate('/family-cards')}>
              Kembali
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <Card title="Informasi Kartu Keluarga">
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-600">Nomor KK</label>
            <p className="font-semibold text-lg">{familyCard.nomor_kk}</p>
          </div>

          {familyCard.address && (
            <div>
              <label className="text-sm text-gray-600">Alamat</label>
              <p>
                {familyCard.address.street_address}
                <br />
                RT {familyCard.address.rt}/RW {familyCard.address.rw}
                <br />
                {familyCard.address.sub_district}, {familyCard.address.district}
                <br />
                {familyCard.address.city}, {familyCard.address.province} {familyCard.address.postal_code}
              </p>
            </div>
          )}

          <div>
            <label className="text-sm text-gray-600">Kepala Keluarga</label>
            <p className="font-medium">{familyCard.head_of_family?.name || '-'}</p>
          </div>
        </div>
      </Card>

      <Card title="Anggota Keluarga" className="mt-6">
        <div className="mb-4">
          <Button onClick={handleAddMember}>
            Tambah Anggota
          </Button>
        </div>

        {members.length === 0 ? (
          <p className="text-center text-gray-600 py-4">
            Belum ada anggota keluarga
          </p>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{member.user?.name}</h3>
                      {member.user?.telegram_id && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          Telegram
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {member.relationship_type}
                      {member.relationship_subtype && ` (${member.relationship_subtype})`}
                    </p>
                    {member.user?.nik && (
                      <p className="text-sm text-gray-500 mt-1">
                        NIK: {member.user.nik}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEditMember(member)}
                      variant="secondary"
                      className="text-sm"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeleteMember(member.id!)}
                      variant="secondary"
                      className="text-sm"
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

      <div className="mt-6">
        <Button onClick={() => navigate('/family-cards')} variant="secondary">
          Kembali ke Daftar
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMember ? 'Edit Anggota Keluarga' : 'Tambah Anggota Keluarga'}
      >
        <FamilyMemberForm
          familyCardId={parseInt(id!)}
          member={editingMember}
          onSuccess={handleMemberSaved}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
