export type DemoRole = 'user' | 'admin';

export const DEMO_ADMIN_USERNAME = '112233';
export const DEMO_USER_USERNAME = import.meta.env?.VITE_DEMO_USERNAME ?? '';
const demoUserPassword = import.meta.env?.VITE_DEMO_PASSWORD ?? '';

const normalizeUsername = (username: string) => username.trim().replace(/\s+/g, ' ').toLowerCase();

export function resolveDemoRole(
  username: string,
  password: string,
  demoEmail = DEMO_USER_USERNAME,
  expectedPassword = demoUserPassword,
): DemoRole | null {
  const normalizedUsername = normalizeUsername(username);
  const trimmedPassword = password.trim();

  if (normalizedUsername === DEMO_ADMIN_USERNAME && trimmedPassword === '112233') return 'admin';
  if (demoEmail && expectedPassword &&
      normalizedUsername === normalizeUsername(demoEmail) &&
      trimmedPassword === expectedPassword) return 'user';
  return null;
}