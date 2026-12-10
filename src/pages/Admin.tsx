import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Header from '@/components/dashboard/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet } from '@/contexts/WalletContext';
import type { DemoDepositAddress } from '@/lib/demo-withdrawal';

const formatUsd = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const Admin = () => {
  const { isAuthenticated, role } = useAuth();
  const { balances, totalBalance, transactions, demoDepositAddresses, demoDepositRequests, demoWithdrawalRequests, saveDemoDepositAddress, confirmDemoDeposit } = useWallet();
  const navigate = useNavigate();
  const [addressForms, setAddressForms] = useState<Record<string, DemoDepositAddress>>({});
  useEffect(() => {
    if (!isAuthenticated) navigate('/', { replace: true });
    else if (role !== 'admin') navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate, role]);
  if (!isAuthenticated || role !== 'admin') return null;

  const saveAddress = (coin: string) => {
    const entry = addressForms[coin] ?? demoDepositAddresses.find(item => item.coin === coin);
    if (!entry?.address.trim() || !entry.network.trim()) return;
    saveDemoDepositAddress(entry);
  };
  return <div className="min-h-screen bg-background"><Header /><main className="container max-w-6xl space-y-8 px-4 py-8">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 flex items-center gap-2 text-sm font-medium text-primary"><ShieldCheck className="h-4 w-4" /> Administration Workspace</p><h1 className="font-display text-3xl font-bold">Admin Overview</h1><p className="mt-2 text-muted-foreground">Account balances and activity records.</p></div><Button onClick={() => navigate('/dashboard')} className="gap-2 self-start sm:self-auto">Open User View <ArrowRight className="h-4 w-4" /></Button></div>
    <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-3"><div className="glass-card rounded-lg p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="h-4 w-4" /> Available Balance</div><p className="mt-3 text-2xl font-semibold tabular-nums">{formatUsd(totalBalance)}</p></div><div className="glass-card rounded-lg p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Activity className="h-4 w-4" /> Assets</div><p className="mt-3 text-2xl font-semibold tabular-nums">{balances.length}</p></div><div className="glass-card rounded-lg p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Activity className="h-4 w-4" /> Activity Records</div><p className="mt-3 text-2xl font-semibold tabular-nums">{transactions.length}</p></div></section>
    <section className="space-y-4"><div><h2 className="text-xl font-semibold">Deposit Destinations</h2><p className="mt-1 text-sm text-muted-foreground">Configure the address and network for each asset.</p></div><div className="grid gap-4 md:grid-cols-2">{demoDepositAddresses.map(item => { const form = addressForms[item.coin] ?? item; return <div key={item.coin} className="space-y-3 rounded-lg border p-4"><p className="font-medium">{item.coin} · {item.network}</p><div className="space-y-2"><Label htmlFor={`network-${item.coin}`}>Network</Label><Input id={`network-${item.coin}`} value={form.network} onChange={event => setAddressForms(prev => ({ ...prev, [item.coin]: { ...form, network: event.target.value } }))} /></div><div className="space-y-2"><Label htmlFor={`address-${item.coin}`}>Destination Address</Label><Input id={`address-${item.coin}`} value={form.address} onChange={event => setAddressForms(prev => ({ ...prev, [item.coin]: { ...form, address: event.target.value } }))} /></div><Button size="sm" onClick={() => saveAddress(item.coin)}>Save Address</Button></div>; })}</div></section>
    <section className="space-y-4"><div><h2 className="text-xl font-semibold">Pending Deposit Reviews</h2><p className="mt-1 text-sm text-muted-foreground">Confirm review requests and update linked withdrawal status.</p></div>{demoDepositRequests.length === 0 ? <p className="border-y border-border py-5 text-sm text-muted-foreground">No deposit requests.</p> : <div className="divide-y divide-border border-y border-border">{demoDepositRequests.map(request => { const withdrawal = demoWithdrawalRequests.find(item => item.id === request.withdrawalId); return <div key={request.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-medium">{request.username} · ${request.amount.toLocaleString()} {request.coin} review</p><p className="text-sm text-muted-foreground">{request.network} · {request.status === 'pending' ? 'Pending Confirmation' : 'Confirmed'}</p><p className="break-all text-xs text-muted-foreground">Deposit Address: {request.address}</p><p className="text-xs text-muted-foreground">Withdrawal: {withdrawal?.amount} {withdrawal?.coin} to {withdrawal?.destinationAddress}</p></div>{request.status === 'pending' ? <Button onClick={() => confirmDemoDeposit(request.id)}>Confirm Request</Button> : <span className="text-sm font-medium text-green-600">Confirmed</span>}</div>; })}</div>}</section>
    <section className="space-y-4"><div><h2 className="text-xl font-semibold">Asset Balances</h2><p className="mt-1 text-sm text-muted-foreground">Current portfolio values.</p></div><div className="divide-y divide-border border-y border-border">{balances.map(balance => <div key={balance.symbol} className="flex items-center justify-between gap-4 py-4"><div className="flex min-w-0 items-center gap-3"><img src={balance.image} alt="" className="h-9 w-9 shrink-0 rounded-full" /><div><p className="truncate font-medium">{balance.coin}</p><p className="text-sm text-muted-foreground">{balance.symbol}</p></div></div><div className="text-right"><p className="font-medium tabular-nums">{balance.amount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {balance.symbol}</p><p className="text-sm text-muted-foreground tabular-nums">{formatUsd(balance.usdValue)}</p></div></div>)}</div></section>
    <section className="space-y-4"><div><h2 className="text-xl font-semibold">Recent Activity</h2><p className="mt-1 text-sm text-muted-foreground">Current wallet activity.</p></div>{transactions.length === 0 ? <p className="border-y border-border py-5 text-sm text-muted-foreground">No activity recorded.</p> : <div className="divide-y divide-border border-y border-border">{transactions.slice(0, 8).map(transaction => <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium capitalize">{transaction.type} · {transaction.coin}</p><p className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleString()}</p></div><div className="text-right"><p className="font-medium tabular-nums">{transaction.amount.toLocaleString('en-US', { maximumFractionDigits: 6 })}</p><p className="text-sm text-muted-foreground tabular-nums">{formatUsd(transaction.usdValue)}</p></div></div>)}</div>}</section>
    <p className="border-t pt-4 text-center text-xs text-muted-foreground">Testnet Preview</p>
  </main></div>;
};
export default Admin;
