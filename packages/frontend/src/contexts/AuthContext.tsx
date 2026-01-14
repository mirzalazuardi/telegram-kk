import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { retrieveLaunchParams } from '@telegram-apps/sdk';
import { authService } from '../services/auth.service';
import type { AuthUser } from '@telegram-kk/shared';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      setIsLoading(false);
    } else {
      // Try to authenticate with Telegram
      authenticateWithTelegram();
    }
  }, []);

  const authenticateWithTelegram = async () => {
    try {
      const { initDataRaw } = retrieveLaunchParams();

      if (!initDataRaw) {
        console.log('No Telegram initData available');
        setIsLoading(false);
        return;
      }

      const response = await authService.loginWithTelegram(initDataRaw);

      // Save token and user
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      setUser(response.user);
    } catch (error) {
      console.error('Authentication failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    setIsLoading(true);
    await authenticateWithTelegram();
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
