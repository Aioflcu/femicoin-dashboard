import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet } from '@/contexts/WalletContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface WithdrawModalProps { open: boolean; onOpenChange: (open: boolean) => void; }
type Step = 'amount' | 'destination' | 'demo-deposit' | 'pending';
const WithdrawModal = ({ open, onOpenChange }: WithdrawModalProps) => {
  const { user } = useAuth();
  const { balances, submitDemoWithdrawal, demoDepositRequests, demoWithdrawalRequests } = useWallet();
  const [step, setStep] = useState<Step>('amount');
  const [selectedCoin, setSelectedCoin] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [requestId, setRequestId] = useState('');
  const selectedBalance = balances.find(balance => balance.symbol === selectedCoin);
  const maxAmount = selectedBalance?.amount ?? 0;
  const currentWithdrawal = demoWithdrawalRequests.find(item => item.id === requestId);
  const currentDeposit = demoDepositRequests.find(item => item.withdrawalId === requestId);

  const close = (nextOpen: boolean) => {
    if (!nextOpen) { setStep('amount'); setSelectedCoin(''); setAmount(''); setDestinationAddress(''); setRequestId(''); }
    onOpenChange(nextOpen);
  };
  const proceedToAddress = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!selectedBalance || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > maxAmount) {
      toast({ title: 'Invalid demo amount', description: 'Choose an amount within the displayed demo balance.', variant: 'destructive' });
      return;
    }
    setStep('destination');
  };
  const proceedToNotice = (event: React.FormEvent) => {
    event.preventDefault();
    if (!destinationAddress.trim()) return;
    setStep('demo-deposit');
  };
  const submitRequest = () => {
    if (!user || !submitDemoWithdrawal({ username: user.username, coin: selectedCoin, amount: Number(amount), destinationAddress: destinationAddress.trim() })) {
      toast({ title: 'Could not create demo request', description: 'Check the amount and destination address.', variant: 'destructive' });
      return;
    }
    const created = demoWithdrawalRequests[0];
    // The state update is asynchronous; use a stable generated request ID from the newly persisted entry.
    const nextRequest = JSON.parse(localStorage.getItem('gv_demo_withdrawal_requests') ?? '[]')[0] as { id: string } | undefined;
    setRequestId(nextRequest?.id ?? created?.id ?? '');
    setStep('pending');
  };

  return <Dialog open={open} onOpenChange={close}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display"><ArrowUpRight className="h-5 w-5 text-primary" />Demo withdrawal</DialogTitle>
        <DialogDescription>Simulation only. This flow does not send cryptocurrency or accept money.</DialogDescription>
      </DialogHeader>
      <div className="mb-1 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold tracking-wide">DEMO ONLY · NO REAL FUNDS OR BLOCKCHAIN TRANSACTIONS</div>
      {step === 'amount' && <form onSubmit={proceedToAddress} className="mt-3 space-y-4">
        <div className="space-y-2"><Label htmlFor="withdraw-token">Asset</Label><Select value={selectedCoin} onValueChange={value => { setSelectedCoin(value); setAmount(''); }}><SelectTrigger id="withdraw-token"><SelectValue placeholder="Choose a demo asset" /></SelectTrigger><SelectContent>{balances.filter(item => item.amount > 0).map(item => <SelectItem key={item.symbol} value={item.symbol}>{item.coin} ({item.symbol})</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="withdraw-amount">Amount</Label><Input id="withdraw-amount" type="number" value={amount} onChange={event => setAmount(event.target.value)} step="any" min="0" max={maxAmount} placeholder="0.00" required />{selectedBalance && <p className="text-xs text-muted-foreground">Demo balance: {maxAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {selectedCoin}</p>}</div>
        <Button type="submit" className="w-full" disabled={!selectedCoin || !amount}>Continue</Button>
      </form>}
      {step === 'destination' && <form onSubmit={proceedToNotice} className="mt-3 space-y-4"><p className="text-sm">Enter the destination address for <strong>{selectedCoin}</strong>. This is stored only as demo data.</p><div className="space-y-2"><Label htmlFor="destination-address">{selectedCoin} destination address</Label><Input id="destination-address" value={destinationAddress} onChange={event => setDestinationAddress(event.target.value)} placeholder="Demo destination address" required /></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('amount')}>Back</Button><Button type="submit" className="flex-1">Continue</Button></div></form>}
      {step === 'demo-deposit' && <div className="mt-3 space-y-4"><Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>DEMO SIMULATION — no payment required</AlertTitle><AlertDescription>This prototype displays a simulated $4,000 deposit-review step only. Do not send money or cryptocurrency. Admin confirmation will add simulated USDT to the demo balance and mark this withdrawal request ready.</AlertDescription></Alert><div className="rounded-lg border p-3 text-sm"><p><strong>Asset:</strong> {selectedCoin}</p><p><strong>Withdrawal amount:</strong> {amount} {selectedCoin}</p><p className="break-all"><strong>Destination:</strong> {destinationAddress}</p><p><strong>Simulated review amount:</strong> $4,000 (no funds collected)</p></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('destination')}>Back</Button><Button type="button" className="flex-1" onClick={submitRequest}>Submit demo request</Button></div></div>}
      {step === 'pending' && <div className="mt-3 space-y-4"><Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>Demo request submitted</AlertTitle><AlertDescription>Request is pending admin confirmation. This is a local simulation; no real deposit or transfer has occurred.</AlertDescription></Alert><p className="text-sm">Deposit review: <strong>{currentDeposit?.status === 'confirmed' ? 'Confirmed (simulated)' : 'Pending admin confirmation'}</strong></p><p className="text-sm">Withdrawal: <strong>{currentWithdrawal?.status === 'ready' ? 'Ready (simulated)' : 'Pending review'}</strong></p><Button className="w-full" onClick={() => close(false)}>Done</Button></div>}
    </DialogContent>
  </Dialog>;
};
export default WithdrawModal;
