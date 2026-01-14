export interface AuthUser {
  id: number;
  telegram_id: string;
  nik: string;
  name: string;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface TelegramAuthData {
  initData: string;
  initDataRaw?: string;
}
