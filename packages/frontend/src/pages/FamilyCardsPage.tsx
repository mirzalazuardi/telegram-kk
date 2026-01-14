import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { familyCardService } from '../services/family-card.service';
import type { FamilyCardWithDetails } from '@telegram-kk/shared';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { useAuth } from '../contexts/AuthContext';

export function FamilyCardsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [familyCards, setFamilyCards] = useState<FamilyCardWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFamilyCards();
  }, []);

  const loadFamilyCards = async () => {
    try {
      setIsLoading(true);
      const data = await familyCardService.getAll();
      setFamilyCards(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Gagal memuat data kartu keluarga');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kartu keluarga ini?')) {
      return;
    }

    try {
      await familyCardService.delete(id);
      setFamilyCards(familyCards.filter(kk => kk.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Gagal menghapus kartu keluarga');
    }
  };

  if (isLoading) {
    return <Loading message="Memuat kartu keluarga..." />;
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Kartu Keluarga</h1>
        <Button onClick={() => navigate('/family-cards/new')}>
          Tambah Kartu Keluarga
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {familyCards.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">Belum ada kartu keluarga</p>
            <Button onClick={() => navigate('/family-cards/new')}>
              Buat Kartu Keluarga
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {familyCards.map((kk) => (
            <Card key={kk.id}>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Nomor KK</label>
                  <p className="font-semibold text-lg">{kk.nomor_kk}</p>
                </div>

                {kk.address && (
                  <div>
                    <label className="text-sm text-gray-600">Alamat</label>
                    <p className="text-sm">
                      {kk.address.street_address}, RT {kk.address.rt}/RW {kk.address.rw}
                      <br />
                      {kk.address.sub_district}, {kk.address.district}
                      <br />
                      {kk.address.city}, {kk.address.province}
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-sm text-gray-600">Kepala Keluarga</label>
                  <p className="font-medium">
                    {kk.head_of_family?.name || '-'}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => navigate(`/family-cards/${kk.id}`)}
                    fullWidth
                  >
                    Lihat Detail
                  </Button>
                  {user?.isAdmin && (
                    <Button
                      onClick={() => handleDelete(kk.id!)}
                      variant="secondary"
                      fullWidth
                    >
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
