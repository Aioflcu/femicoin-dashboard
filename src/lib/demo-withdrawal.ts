export interface DemoDepositAddress {
  coin: string;
  network: string;
  address: string;
}

export interface DemoDepositRequest {
  id: string;
  username: string;
  amount: number;
  address: string;
  network: string;
  coin: string;
  status: 'pending' | 'confirmed';
  withdrawalId: string;
  createdAt: string;
}

export interface DemoWithdrawalRequest {
  id: string;
  username: string;
  coin: string;
  amount: number;
  destinationAddress: string;
  status: 'pending_deposit' | 'pending_confirmation' | 'ready';
  createdAt: string;
}

export const DEMO_DEPOSIT_KEY = 'gv_demo_deposit_requests';
export const DEMO_WITHDRAWAL_KEY = 'gv_demo_withdrawal_requests';
export const DEMO_DEPOSIT_ADDRESS_KEY = 'gv_demo_deposit_addresses';

export const getJson = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
};

export const setJson = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getDemoDepositAddresses = () => getJson<DemoDepositAddress[]>(DEMO_DEPOSIT_ADDRESS_KEY, [
  { coin: 'USDT', network: 'TRC20 Demo', address: 'DEMO ONLY — no real deposit address configured' },
  { coin: 'BTC', network: 'Bitcoin Demo', address: 'DEMO ONLY — no real deposit address configured' },
  { coin: 'ETH', network: 'ERC20 Demo', address: 'DEMO ONLY — no real deposit address configured' },
  { coin: 'BNB', network: 'BEP20 Demo', address: 'DEMO ONLY — no real deposit address configured' },
  { coin: 'SOL', network: 'Solana Demo', address: 'DEMO ONLY — no real deposit address configured' },
]);

export const getDemoDepositRequests = () => getJson<DemoDepositRequest[]>(DEMO_DEPOSIT_KEY, []);
export const getDemoWithdrawalRequests = () => getJson<DemoWithdrawalRequest[]>(DEMO_WITHDRAWAL_KEY, []);
