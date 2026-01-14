import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold">Selamat Datang!</h1>
        <p className="mt-2">Sistem Manajemen Kartu Keluarga</p>
        {user && (
          <p className="mt-1 text-blue-100">
            {user.name} {user.isAdmin && '(Admin)'}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="text-center py-4">
            <div className="text-4xl mb-3">👤</div>
            <h3 className="font-semibold text-lg mb-2">Profil Saya</h3>
            <p className="text-gray-600 text-sm mb-4">
              Lihat dan edit data pribadi Anda
            </p>
            <Button onClick={() => navigate('/profile')} fullWidth>
              Lihat Profil
            </Button>
          </div>
        </Card>

        <Card>
          <div className="text-center py-4">
            <div className="text-4xl mb-3">👨‍👩‍👧‍👦</div>
            <h3 className="font-semibold text-lg mb-2">Kartu Keluarga</h3>
            <p className="text-gray-600 text-sm mb-4">
              Kelola data kartu keluarga Anda
            </p>
            <Button onClick={() => navigate('/family-cards')} fullWidth>
              Lihat Kartu Keluarga
            </Button>
          </div>
        </Card>

        {user?.isAdmin && (
          <>
            <Card>
              <div className="text-center py-4">
                <div className="text-4xl mb-3">👥</div>
                <h3 className="font-semibold text-lg mb-2">Manajemen User</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Kelola semua pengguna sistem
                </p>
                <Button onClick={() => navigate('/admin/users')} fullWidth>
                  Kelola User
                </Button>
              </div>
            </Card>

            <Card>
              <div className="text-center py-4">
                <div className="text-4xl mb-3">📍</div>
                <h3 className="font-semibold text-lg mb-2">Manajemen Alamat</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Kelola data alamat di sistem
                </p>
                <Button onClick={() => navigate('/addresses')} fullWidth>
                  Kelola Alamat
                </Button>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
