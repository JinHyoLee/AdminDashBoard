import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Profile {
  name: string;
  email: string;
  photo: string | null; // 줄인 이미지(data URL)
}

export interface Company {
  name: string; // 헤더 로고 자리에 표시됨
  logo: string | null;
  description: string;
  phone: string;
}

export interface Notifications {
  newOrder: boolean; // 처리 대기 주문
  newUser: boolean; // 오늘 가입한 사용자
  lowStock: boolean; // 재고 부족 상품
}

export type Theme = 'dark' | 'light';

interface SettingsState {
  theme: Theme;
  profile: Profile;
  company: Company;
  notifications: Notifications;
  /**
   * 데모용 관리자 비밀번호.
   * 로그인·서버가 없어서 '현재 비밀번호 확인'을 위해 브라우저에 저장함.
   * 실제 서비스에서는 비밀번호를 브라우저에 저장하지 않고 서버에서 암호화해 처리해야 함.
   */
  password: string;
  toggleTheme: () => void;
  updateProfile: (profile: Profile) => void;
  updateCompany: (company: Company) => void;
  updateNotifications: (notifications: Notifications) => void;
  /** 성공하면 null, 실패하면 이유를 돌려줌 */
  changePassword: (current: string, next: string) => string | null;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      profile: { name: 'Admin', email: 'admin@example.com', photo: null },
      company: { name: 'ADMIN', logo: null, description: '', phone: '' },
      notifications: { newOrder: true, newUser: true, lowStock: true },
      password: 'admin1234',

      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      updateProfile: (profile) => set({ profile }),
      updateCompany: (company) => set({ company }),
      updateNotifications: (notifications) => set({ notifications }),

      changePassword: (current, next) => {
        if (current !== get().password) return '현재 비밀번호가 맞지 않아요.';
        set({ password: next });
        return null;
      },
    }),
    // 브라우저 localStorage에 저장 → 새로고침해도 유지됨
    { name: 'admin-settings' },
  ),
);
