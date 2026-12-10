export type DemoRole = 'user' | 'admin';

export const DEMO_ADMIN_USERNAME = '112233';
export const DEMO_USER_USERNAME = 'Linda Kate Peter';

const normalizeUsername = (username: string) => username.trim().replace(/\s+/g, ' ').toLowerCase();

export function resolveDemoRole(username: string, password: string): DemoRole | null {
  const normalizedUsername = normalizeUsername(username);
  const trimmedPassword = password.trim();

  if (normalizedUsername === DEMO_ADMIN_USERNAME && trimmedPassword === '112233') return 'admin';
  if (normalizedUsername === normalizeUsername(DEMO_USER_USERNAME) && trimmedPassword === 'Mika') return 'user';
  return null;
}