export interface DemoDepositAddress {
  coin: string;
  network: string;
  address: string;
}

const demoAddress = (coin: string) => `TESTNET PLACEHOLDER - ${coin} address is not depositable`;

export const DEMO_WITHDRAWAL_ASSETS: Record<string, DemoDepositAddress> = {
  BTC: { coin: 'BTC', network: 'Bitcoin Mainnet', address: demoAddress('BTC') },
  ETH: { coin: 'ETH', network: 'Ethereum Mainnet', address: demoAddress('ETH') },
  USDT: { coin: 'USDT', network: 'TRC20 / ERC20', address: demoAddress('USDT') },
  BNB: { coin: 'BNB', network: 'BNB Smart Chain', address: demoAddress('BNB') },
  SOL: { coin: 'SOL', network: 'Solana Mainnet', address: demoAddress('SOL') },
};

export const getDemoWithdrawalAsset = (coin: string): DemoDepositAddress =>
  DEMO_WITHDRAWAL_ASSETS[coin] ?? {
    coin,
    network: 'Demo Testnet',
    address: demoAddress(coin),
  };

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
  status: 'pending_deposit' | 'pending_confirmation' | 'ready' | 'completed';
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

export const getDemoDepositAddresses = (): DemoDepositAddress[] =>
  getJson<DemoDepositAddress[]>(DEMO_DEPOSIT_ADDRESS_KEY, []).filter(entry =>
    typeof entry?.coin === 'string' &&
    typeof entry?.network === 'string' &&
    typeof entry?.address === 'string' &&
    entry.address.trim().length > 0 &&
    !/demo only|no real deposit address configured|placeholder/i.test(entry.address) &&
    !/\bdemo\b/i.test(entry.network)
  );

export const getDemoDepositRequests = () => getJson<DemoDepositRequest[]>(DEMO_DEPOSIT_KEY, []);
export const getDemoWithdrawalRequests = () => getJson<DemoWithdrawalRequest[]>(DEMO_WITHDRAWAL_KEY, []);
