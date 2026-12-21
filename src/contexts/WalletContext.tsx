import { withdrawFunds } from '@/lib/wallet';
import { getDemoDepositAddresses, getDemoDepositRequests, getDemoWithdrawalRequests, setJson, DEMO_DEPOSIT_ADDRESS_KEY, DEMO_DEPOSIT_KEY, DEMO_WITHDRAWAL_KEY, type DemoDepositAddress, type DemoDepositRequest, type DemoWithdrawalRequest } from '@/lib/demo-withdrawal';
import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export interface Transaction {
  id: string;
  type: 'received' | 'sent' | 'swapped' | 'bought' | 'withdrawn' | 'sold';
  coin: string;
  amount: number;
  usdValue: number;
  status: 'pending' | 'success';
  date: string;
  address?: string;
}
export interface WalletBalance { coin: string; symbol: string; amount: number; usdValue: number; image: string; }
interface WalletContextType {
  balances: WalletBalance[];
  transactions: Transaction[];
  totalBalance: number;
  withdraw: (coin: string, amount: number) => boolean;
  executeTrade: (type: 'buy' | 'sell' | 'swap', coin: string, amount: number, price: number, coinName: string, coinImage: string) => void;
  demoDepositAddresses: DemoDepositAddress[];
  demoDepositRequests: DemoDepositRequest[];
  demoWithdrawalRequests: DemoWithdrawalRequest[];
  saveDemoDepositAddress: (entry: DemoDepositAddress) => void;
  submitDemoWithdrawal: (data: Omit<DemoWithdrawalRequest, 'id' | 'status' | 'createdAt'>) => DemoWithdrawalRequest | null;
  confirmDemoDeposit: (depositId: string) => boolean;
}
const WalletContext = createContext<WalletContextType | undefined>(undefined);
const initialBalances: WalletBalance[] = [
  { coin: 'Bitcoin', symbol: 'BTC', amount: 98.5234, usdValue: 10244652.63, image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
  { coin: 'Ethereum', symbol: 'ETH', amount: 12.456, usdValue: 45000, image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
  { coin: 'Tether', symbol: 'USDT', amount: 205347.37, usdValue: 205347.37, image: 'https://assets.coingecko.com/coins/images/325/small/Tether.png' },
  { coin: 'BNB', symbol: 'BNB', amount: 25.8, usdValue: 3500, image: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
  { coin: 'Solana', symbol: 'SOL', amount: 45.23, usdValue: 1500, image: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
];
const initialTransactions: Transaction[] = [
  { id: '1', type: 'received', coin: 'BTC', amount: 0.05, usdValue: 2150, status: 'success', date: '2024-01-15T10:30:00Z' },
  { id: '2', type: 'sent', coin: 'ETH', amount: 1.2, usdValue: 2880, status: 'success', date: '2024-01-14T15:45:00Z' },
  { id: '3', type: 'bought', coin: 'SOL', amount: 10, usdValue: 789, status: 'success', date: '2024-01-13T09:20:00Z' },
  { id: '4', type: 'swapped', coin: 'USDT → BNB', amount: 500, usdValue: 500, status: 'success', date: '2024-01-12T18:00:00Z' },
  { id: '5', type: 'received', coin: 'USDT', amount: 1000, usdValue: 1000, status: 'success', date: '2024-01-11T12:15:00Z' },
];

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [balances, setBalances] = useState<WalletBalance[]>(initialBalances);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [demoDepositAddresses, setDemoDepositAddresses] = useState(getDemoDepositAddresses);
  const [demoDepositRequests, setDemoDepositRequests] = useState(getDemoDepositRequests);
  const [demoWithdrawalRequests, setDemoWithdrawalRequests] = useState(getDemoWithdrawalRequests);
  const totalBalance = useMemo(() => balances.reduce((sum, b) => sum + b.usdValue, 0), [balances]);

  useEffect(() => {
    const sync = () => {
      setDemoDepositAddresses(getDemoDepositAddresses());
      setDemoDepositRequests(getDemoDepositRequests());
      setDemoWithdrawalRequests(getDemoWithdrawalRequests());
    };
    window.addEventListener('gv-demo-workflow-updated', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('gv-demo-workflow-updated', sync); window.removeEventListener('storage', sync); };
  }, []);

  const saveDemoDepositAddress = (entry: DemoDepositAddress) => {
    const next = [...demoDepositAddresses.filter(item => item.coin !== entry.coin), entry];
    setJson(DEMO_DEPOSIT_ADDRESS_KEY, next);
    setDemoDepositAddresses(next);
    window.dispatchEvent(new Event('gv-demo-workflow-updated'));
  };

  const submitDemoWithdrawal = (data: Omit<DemoWithdrawalRequest, 'id' | 'status' | 'createdAt'>) => {
    const balance = balances.find(item => item.symbol === data.coin);
    if (!balance || !Number.isFinite(data.amount) || data.amount <= 0 || data.amount > balance.amount || !data.destinationAddress.trim()) return null;
    const id = crypto.randomUUID();
    const withdrawal: DemoWithdrawalRequest = { ...data, id, status: 'pending_confirmation', createdAt: new Date().toISOString() };
    const depositAddress = demoDepositAddresses.find(item => item.coin === data.coin);
    const deposit: DemoDepositRequest = {
      id: crypto.randomUUID(), username: data.username, amount: 4000,
      address: depositAddress?.address ?? 'DEMO ONLY — no address configured',
      network: depositAddress?.network ?? 'Demo network', coin: data.coin,
      status: 'pending', withdrawalId: id, createdAt: new Date().toISOString(),
    };
    const withdrawals = [withdrawal, ...getDemoWithdrawalRequests()];
    const deposits = [deposit, ...getDemoDepositRequests()];
    setJson(DEMO_WITHDRAWAL_KEY, withdrawals);
    setJson(DEMO_DEPOSIT_KEY, deposits);
    setDemoWithdrawalRequests(withdrawals);
    setDemoDepositRequests(deposits);
    window.dispatchEvent(new Event('gv-demo-workflow-updated'));
    return withdrawal;
  };

  const confirmDemoDeposit = (depositId: string) => {
    const deposits = getDemoDepositRequests();
    const deposit = deposits.find(item => item.id === depositId && item.status === 'pending');
    if (!deposit) return false;
    const withdrawals = getDemoWithdrawalRequests().map(item => item.id === deposit.withdrawalId ? { ...item, status: 'ready' as const } : item);
    const updatedDeposits = deposits.map(item => item.id === depositId ? { ...item, status: 'confirmed' as const } : item);
    setJson(DEMO_DEPOSIT_KEY, updatedDeposits);
    setJson(DEMO_WITHDRAWAL_KEY, withdrawals);
    setDemoDepositRequests(updatedDeposits);
    setDemoWithdrawalRequests(withdrawals);
    setBalances(previous => {
      const tether = previous.find(item => item.symbol === 'USDT');
      return tether
        ? previous.map(item => item.symbol === 'USDT' ? { ...item, amount: item.amount + deposit.amount, usdValue: item.usdValue + deposit.amount } : item)
        : [...previous, { coin: 'Tether', symbol: 'USDT', amount: deposit.amount, usdValue: deposit.amount, image: 'https://assets.coingecko.com/coins/images/325/small/Tether.png' }];
    });
    setTransactions(previous => [{ id: deposit.id, type: 'received', coin: 'USDT · DEMO DEPOSIT', amount: deposit.amount, usdValue: deposit.amount, status: 'success', date: new Date().toISOString() }, ...previous]);
    window.dispatchEvent(new Event('gv-demo-workflow-updated'));
    return true;
  };

  const withdraw = (coin: string, amount: number) => {
    const result = withdrawFunds(balances, coin, amount);
    if (!result) return false;
    setBalances(result.balances);
    setTransactions(prev => [result.transaction, ...prev]);
    return true;
  };

  const executeTrade = (type: 'buy' | 'sell' | 'swap', coin: string, amount: number, price: number, coinName: string, coinImage: string) => {
    const usdValue = amount * price;
    if (type === 'buy') {
      setBalances(prev => {
        const updated = prev.map(b => b.symbol === 'USDT' ? { ...b, amount: b.amount - usdValue, usdValue: b.usdValue - usdValue } : b.symbol === coin ? { ...b, amount: b.amount + amount, usdValue: b.usdValue + usdValue } : b);
        if (!updated.some(b => b.symbol === coin)) updated.push({ coin: coinName, symbol: coin, amount, usdValue, image: coinImage });
        return updated;
      });
      setTransactions(prev => [{ id: Date.now().toString(), type: 'bought', coin, amount, usdValue, status: 'success', date: new Date().toISOString() }, ...prev]);
    }
    if (type === 'sell') {
      setBalances(prev => prev.map(b => b.symbol === 'USDT' ? { ...b, amount: b.amount + usdValue, usdValue: b.usdValue + usdValue } : b.symbol === coin ? { ...b, amount: b.amount - amount, usdValue: b.usdValue - usdValue } : b).filter(b => b.amount > 0));
      setTransactions(prev => [{ id: Date.now().toString(), type: 'sold', coin, amount, usdValue, status: 'success', date: new Date().toISOString() }, ...prev]);
    }
    if (type === 'swap') {
      setBalances(prev => prev.map(b => b.symbol === coin ? { ...b, amount: b.amount - amount, usdValue: b.usdValue - usdValue } : b).filter(b => b.amount > 0));
      setTransactions(prev => [{ id: Date.now().toString(), type: 'swapped', coin: coinName, amount, usdValue, status: 'success', date: new Date().toISOString() }, ...prev]);
    }
  };

  return <WalletContext.Provider value={{ balances, transactions, totalBalance, withdraw, executeTrade, demoDepositAddresses, demoDepositRequests, demoWithdrawalRequests, saveDemoDepositAddress, submitDemoWithdrawal, confirmDemoDeposit }}>{children}</WalletContext.Provider>;
};
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};
