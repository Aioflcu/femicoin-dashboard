import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet } from '@/contexts/WalletContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ArrowUpRight, Clock3, Hash } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface WithdrawModalProps { open: boolean; onOpenChange: (open: boolean) => void; }
type Step = 'amount' | 'destination' | 'demo-deposit' | 'pending';

const WithdrawModal = ({ open, onOpenChange }: WithdrawModalProps) => {
  const { user } = useAuth();
  const { balances, demoDepositAddresses, submitDemoWithdrawal, demoWithdrawalRequests } = useWallet();
  const [step, setStep] = useState<Step>('amount');
  const [selectedCoin, setSelectedCoin] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [requestId, setRequestId] = useState('');
  const selectedBalance = balances.find(balance => balance.symbol === selectedCoin);
  const depositAddress = demoDepositAddresses.find(item => item.coin === selectedCoin);
  const maxAmount = selectedBalance?.amount ?? 0;
  const currentWithdrawal = demoWithdrawalRequests.find(item => item.id === requestId);

  const close = (nextOpen: boolean) => {
    if (!nextOpen) { setStep('amount'); setSelectedCoin(''); setAmount(''); setDestinationAddress(''); setRequestId(''); }
    onOpenChange(nextOpen);
  };
  const proceedToAddress = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!selectedBalance || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > maxAmount) {
      toast({ title: 'Invalid amount', description: 'Choose an amount within your available balance.', variant: 'destructive' });
      return;
    }
    setStep('destination');
  };
  const proceedToNotice = (event: React.FormEvent) => {
    event.preventDefault();
    if (!destinationAddress.trim()) return;
    if (!depositAddress?.network.trim()) {
      toast({ title: 'Network unavailable', description: `No network is configured for ${selectedCoin}. Please contact support.`, variant: 'destructive' });
      return;
    }
    setStep('demo-deposit');
  };
  const submitRequest = () => {
    if (!user || !depositAddress?.network.trim()) {
      toast({ title: 'Unable to create request', description: 'Check the amount, destination address, and configured network.', variant: 'destructive' });
      return;
    }
    const withdrawal = submitDemoWithdrawal({
      username: user.username,
      coin: selectedCoin,
      amount: Number(amount),
      destinationAddress: destinationAddress.trim(),
    });
    if (!withdrawal) {
      toast({ title: 'Unable to create request', description: 'Check the amount, destination address, and configured network.', variant: 'destructive' });
      return;
    }
    setRequestId(withdrawal.id);
    setStep('pending');
  };

  return <Dialog open={open} onOpenChange={close}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display"><ArrowUpRight className="h-5 w-5 text-primary" />Withdraw Funds</DialogTitle>
        <DialogDescription>Enter an asset and destination address to create a withdrawal request.</DialogDescription>
      </DialogHeader>
      {step === 'amount' && <form onSubmit={proceedToAddress} className="mt-3 space-y-4">
        <div className="space-y-2"><Label htmlFor="withdraw-token">Asset</Label><Select value={selectedCoin} onValueChange={value => { setSelectedCoin(value); setAmount(''); }}><SelectTrigger id="withdraw-token"><SelectValue placeholder="Choose an asset" /></SelectTrigger><SelectContent>{balances.filter(item => item.amount > 0).map(item => <SelectItem key={item.symbol} value={item.symbol}>{item.coin} ({item.symbol})</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="withdraw-amount">Amount</Label><Input id="withdraw-amount" type="number" value={amount} onChange={event => setAmount(event.target.value)} step="any" min="0" max={maxAmount} placeholder="0.00" required />{selectedBalance && <p className="text-xs text-muted-foreground">Available Balance: {maxAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {selectedCoin}</p>}</div>
        <Button type="submit" className="w-full" disabled={!selectedCoin || !amount}>Continue</Button>
      </form>}
      {step === 'destination' && <form onSubmit={proceedToNotice} className="mt-3 space-y-4"><p className="text-sm">Enter the withdrawal destination for <strong>{selectedCoin}</strong>.</p><div className="space-y-2"><Label htmlFor="destination-address">{selectedCoin} Withdrawal Address</Label><Input id="destination-address" value={destinationAddress} onChange={event => setDestinationAddress(event.target.value)} placeholder="Wallet address" required /></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('amount')}>Back</Button><Button type="submit" className="flex-1">Continue</Button></div></form>}
      {step === 'demo-deposit' && <div className="mt-3 space-y-4"><Alert><AlertTriangle className="h-4 w-4" /><AlertTitle>Demo verification step</AlertTitle><AlertDescription>This school-project preview does not require real funds. No deposit address is shown.</AlertDescription></Alert><div className="rounded-xl border border-slate-700 bg-slate-950 p-4 shadow-lg"><div className="space-y-3"><div><p className="text-xs font-medium uppercase tracking-wider text-slate-400">Demo Network</p><p className="mt-1 text-sm font-medium text-slate-100">{depositAddress?.network}</p></div><div><p className="text-xs font-medium uppercase tracking-wider text-slate-400">Deposit Address</p><p className="mt-2 font-mono text-sm text-slate-400">Hidden in this school-project preview</p></div></div></div><div className="rounded-lg border p-3 text-sm"><p><strong>Asset:</strong> {selectedCoin}</p><p><strong>Withdrawal Amount:</strong> {amount} {selectedCoin}</p><p className="break-all"><strong>Withdrawal Destination:</strong> {destinationAddress}</p><p><strong>Simulated Settlement Amount:</strong> $4,000.00 <span className="text-muted-foreground">(no deposit required)</span></p></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('destination')}>Back</Button><Button type="button" className="flex-1" onClick={submitRequest}>Submit Request</Button></div></div>}
      {step === 'pending' && <div className="mt-3 space-y-4">
        <Card className="overflow-hidden border-border/70 shadow-md">
          <CardHeader className="border-b bg-muted/30 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardDescription className="text-xs font-medium uppercase tracking-[0.16em]">Withdrawal receipt</CardDescription>
                <CardTitle className="text-lg">Transaction details</CardTitle>
              </div>
              <Badge variant="secondary" className="shrink-0 gap-1.5 bg-warning/15 text-warning">
                <Clock3 className="h-3.5 w-3.5" />
                Pending Settlement
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 px-5 py-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Withdrawal On Hold — Pending Verification</AlertTitle>
              <AlertDescription className="space-y-2">
                <p>Transfer queued. This school-project simulation displays a $4,000.00 settlement step; no real deposit is required.</p>
                <p>A $4,000.00 settlement deposit is shown for demonstration only. Do not send funds; it is not required to release a withdrawal.</p>
              </AlertDescription>
            </Alert>
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Asset &amp; Amount</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {Number(amount).toLocaleString('en-US', { maximumFractionDigits: 8 })} {selectedCoin}
              </p>
              <p className="text-sm text-muted-foreground">{selectedBalance?.coin}</p>
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">From Wallet</dt>
                <dd className="text-right font-medium">{user?.username} · {selectedCoin} balance</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Withdrawal Destination</dt>
                <dd className="break-all rounded-md bg-muted/40 p-2 font-mono text-xs leading-relaxed">{destinationAddress}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">Network</dt>
                <dd className="text-right font-medium">{depositAddress?.network ?? 'Not available'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="flex shrink-0 items-center gap-1.5 text-muted-foreground"><Hash className="h-3.5 w-3.5" />Tracking ID</dt>
                <dd className="break-all text-right font-mono text-xs">{currentWithdrawal?.id ?? requestId}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">Timestamp</dt>
                <dd className="text-right font-medium">
                  {currentWithdrawal?.createdAt
                    ? new Date(currentWithdrawal.createdAt).toLocaleString()
                    : 'Unavailable'}
                </dd>
              </div>
            </dl>
            <p className="border-t pt-3 text-center text-xs text-muted-foreground">
              Note, this is a school project. Olufemi David LCUUG240219670
            </p>
          </CardContent>
        </Card>
        <Button className="w-full" onClick={() => close(false)}>Done</Button>
      </div>}
      <p className="mt-3 border-t pt-3 text-center text-xs text-muted-foreground">Testnet Preview</p>
    </DialogContent>
  </Dialog>;
};
export default WithdrawModal;
