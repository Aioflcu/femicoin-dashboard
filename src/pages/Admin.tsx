import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/dashboard/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet } from '@/contexts/WalletContext';

const formatUsd = (amount: number) => amount.toLocaleString('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const Admin = () => {
  const { isAuthenticated, role } = useAuth();
  const { balances, totalBalance, transactions } = useWallet();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) navigate('/', { replace: true });
    else if (role !== 'admin') navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate, role]);

  if (!isAuthenticated || role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container max-w-6xl space-y-8 px-4 py-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
              <ShieldCheck className="h-4 w-4" /> Demo workspace
            </p>
            <h1 className="font-display text-3xl font-bold">Admin overview</h1>
            <p className="mt-2 text-muted-foreground">Virtual balances and simulated account activity.</p>
          </div>
          <Button onClick={() => navigate('/dashboard')} className="gap-2 self-start sm:self-auto">
            Open user view <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div role="note" className="border-y border-border bg-primary/10 px-4 py-3 text-sm text-foreground">
          <strong>DEMO ONLY</strong> · No money is accepted or processed here. All values and activity are simulated.
        </div>

        <section aria-label="Demo account summary" className="grid gap-4 sm:grid-cols-3">
          <div className="glass-card rounded-lg p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="h-4 w-4" /> Virtual portfolio value</div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">{formatUsd(totalBalance)}</p>
          </div>
          <div className="glass-card rounded-lg p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Activity className="h-4 w-4" /> Simulated assets</div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">{balances.length}</p>
          </div>
          <div className="glass-card rounded-lg p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Activity className="h-4 w-4" /> Activity records</div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">{transactions.length}</p>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Virtual asset balances</h2>
            <p className="mt-1 text-sm text-muted-foreground">Current values in this demo session.</p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {balances.map((balance) => (
              <div key={balance.symbol} className="flex items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={balance.image} alt="" className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{balance.coin}</p>
                    <p className="text-sm text-muted-foreground">{balance.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium tabular-nums">{balance.amount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {balance.symbol}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">{formatUsd(balance.usdValue)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Recent simulated activity</h2>
            <p className="mt-1 text-sm text-muted-foreground">Activity from the current demo wallet session.</p>
          </div>
          {transactions.length === 0 ? (
            <p className="border-y border-border py-6 text-sm text-muted-foreground">No activity recorded in this session.</p>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {transactions.slice(0, 8).map((transaction) => (
                <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium capitalize">{transaction.type} · {transaction.coin}</p>
                    <p className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium tabular-nums">{transaction.amount.toLocaleString('en-US', { maximumFractionDigits: 6 })}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">{formatUsd(transaction.usdValue)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Admin;