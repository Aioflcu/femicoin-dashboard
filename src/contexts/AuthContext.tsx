import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DEMO_ADMIN_USERNAME, DEMO_USER_USERNAME, getDemoUserAccountName, resolveDemoRole, type DemoRole } from '@/lib/demo-auth';

interface UserProfile {
  displayName: string;
  profilePicture: string;
}

interface User {
  username: string;
  profile: UserProfile;
  role: DemoRole;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  role: DemoRole | null;
  login: (username: string, password: string) => DemoRole | null;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_SESSION_KEY = 'gv_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    for (const key of ['gv_deposit_confirmed', 'gv_deposit_pending', 'gv_deposit_pending_time', 'gv_withdrawal_requirements']) {
      localStorage.removeItem(key);
    }
    localStorage.removeItem('gv_user');
    const saved = sessionStorage.getItem(USER_SESSION_KEY);
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved) as Partial<User>;
      if (!parsed.username || !parsed.profile) return null;
      if (parsed.username === DEMO_ADMIN_USERNAME && parsed.role === 'admin') return parsed as User;
      const accountName = getDemoUserAccountName(parsed.username);
      if (accountName && parsed.role === 'user') return { ...parsed, username: accountName } as User;
      return null;
    } catch {
      sessionStorage.removeItem(USER_SESSION_KEY);
      return null;
    }
  });

  const isAuthenticated = !!user;

  const login = (username: string, password: string): DemoRole | null => {
    const role = resolveDemoRole(username, password);
    if (!role) return null;

    const accountName = role === 'admin'
      ? DEMO_ADMIN_USERNAME
      : getDemoUserAccountName(username) ?? DEMO_USER_USERNAME;
    const u: User = {
      username: accountName,
      role,
      profile: { displayName: role === 'admin' ? 'Demo Admin' : accountName, profilePicture: '' },
    };
    setUser(u);
    sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(u));
    return role;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem(USER_SESSION_KEY);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, profile: { ...user.profile, ...updates } };
    setUser(updated);
    sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, role: user?.role ?? null, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
