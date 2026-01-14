import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { FamilyCardsPage } from './pages/FamilyCardsPage';
import { FamilyCardDetailPage } from './pages/FamilyCardDetailPage';
import { FamilyCardFormPage } from './pages/FamilyCardFormPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAddressesPage } from './pages/admin/AdminAddressesPage';
import { Loading } from './components/common/Loading';

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loading message="Menginisialisasi aplikasi..." />;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-xl font-semibold mb-2">Akses Ditolak</h2>
          <p className="text-gray-600">
            Aplikasi ini hanya dapat diakses melalui Telegram.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/family-cards" element={<FamilyCardsPage />} />
        <Route path="/family-cards/new" element={<FamilyCardFormPage />} />
        <Route path="/family-cards/:id" element={<FamilyCardDetailPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/addresses" element={<AdminAddressesPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
