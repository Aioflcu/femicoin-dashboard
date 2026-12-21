export type DemoRole = 'user' | 'admin';

export const DEMO_ADMIN_USERNAME = '112233';
export interface DemoUserAccount {
  username: string;
  password: string;
}

export const DEMO_USER_ACCOUNTS: DemoUserAccount[] = [
  {
    username: import.meta.env?.VITE_DEMO_USER_1_NAME?.trim() || 'Linda kate Peter',
    password: import.meta.env?.VITE_DEMO_USER_1_PASSWORD ?? '',
  },
  {
    username: import.meta.env?.VITE_DEMO_USER_2_NAME?.trim() || 'Fredickson smith',
    password: import.meta.env?.VITE_DEMO_USER_2_PASSWORD ?? '',
  },
];

export const DEMO_USER_USERNAME = DEMO_USER_ACCOUNTS[0].username;

const normalizeUsername = (username: string) => username.trim().replace(/\s+/g, ' ').toLowerCase();

export function getDemoUserAccountName(username: string): string | null {
  const normalizedUsername = normalizeUsername(username);
  return DEMO_USER_ACCOUNTS.find(account =>
    normalizeUsername(account.username) === normalizedUsername
  )?.username ?? null;
}

export function resolveDemoRole(
  username: string,
  password: string,
  accounts: DemoUserAccount[] = DEMO_USER_ACCOUNTS,
): DemoRole | null {
  const normalizedUsername = normalizeUsername(username);
  const trimmedPassword = password.trim();

  if (normalizedUsername === DEMO_ADMIN_USERNAME && trimmedPassword === '112233') return 'admin';
  if (accounts.some(account =>
    account.password &&
    normalizeUsername(account.username) === normalizedUsername &&
    trimmedPassword === account.password.trim()
  )) return 'user';
  return null;
}