import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet } from '@/contexts/WalletContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface WithdrawModalProps { open: boolean; onOpenChange: (open: boolean) => void; }
type Step = 'amount' | 'destination' | 'demo-deposit' | 'pending';
const WithdrawModal = ({ open, onOpenChange }: WithdrawModalProps) => {
  const { user } = useAuth();
  const { balances, demoDepositAddresses, submitDemoWithdrawal, demoDepositRequests, demoWithdrawalRequests } = useWallet();
  const [step, setStep] = useState<Step>('amount');
  const [selectedCoin, setSelectedCoin] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [requestId, setRequestId] = useState('');
  const [addressCopied, setAddressCopied] = useState(false);
  const selectedBalance = balances.find(balance => balance.symbol === selectedCoin);
  const depositAddress = demoDepositAddresses.find(item => item.coin === selectedCoin);
  const maxAmount = selectedBalance?.amount ?? 0;
  const currentWithdrawal = demoWithdrawalRequests.find(item => item.id === requestId);
  const currentDeposit = demoDepositRequests.find(item => item.withdrawalId === requestId);

  const close = (nextOpen: boolean) => {
    if (!nextOpen) { setStep('amount'); setSelectedCoin(''); setAmount(''); setDestinationAddress(''); setRequestId(''); setAddressCopied(false); }
    onOpenChange(nextOpen);
  };
  const copyDepositAddress = async () => {
    if (!depositAddress?.address) return;
    try {
      await navigator.clipboard.writeText(depositAddress.address);
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 2000);
    } catch {
      toast({ title: 'Unable to copy address', description: 'Copy the address manually to continue.', variant: 'destructive' });
    }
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
    if (!depositAddress?.address.trim() || !depositAddress.network.trim()) {
      toast({ title: 'Deposit destination unavailable', description: `No deposit address is configured for ${selectedCoin}. Please contact support.`, variant: 'destructive' });
      return;
    }
    setStep('demo-deposit');
  };
  const submitRequest = () => {
    if (!user || !depositAddress?.address.trim() || !depositAddress.network.trim() || !submitDemoWithdrawal({ username: user.username, coin: selectedCoin, amount: Number(amount), destinationAddress: destinationAddress.trim() })) {
      toast({ title: 'Unable to create request', description: 'Check the amount, destination address, and configured deposit details.', variant: 'destructive' });
      return;
    }
    const created = demoWithdrawalRequests[0];
    const nextRequest = JSON.parse(localStorage.getItem('gv_demo_withdrawal_requests') ?? '[]')[0] as { id: string } | undefined;
    setRequestId(nextRequest?.id ?? created?.id ?? '');
    setStep('pending');
  };

  return <Dialog open={open} onOpenChange={close}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display"><ArrowUpRight className="h-5 w-5 text-primary" />Withdraw Funds</DialogTitle>
        <DialogDescription>Enter an asset and destination address to create a withdrawal request.</DialogDescription>
      </DialogHeader>
      {step === 'amount' && <form onSubmit={proceedToAddress} className="mt-3 space-y-4">
        <div className="space-y-2"><Label htmlFor="withdraw-token">Asset</Label><Select value={selectedCoin} onValueChange={value => { setSelectedCoin(value); setAmount(''); setAddressCopied(false); }}><SelectTrigger id="withdraw-token"><SelectValue placeholder="Choose an asset" /></SelectTrigger><SelectContent>{balances.filter(item => item.amount > 0).map(item => <SelectItem key={item.symbol} value={item.symbol}>{item.coin} ({item.symbol})</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="withdraw-amount">Amount</Label><Input id="withdraw-amount" type="number" value={amount} onChange={event => setAmount(event.target.value)} step="any" min="0" max={maxAmount} placeholder="0.00" required />{selectedBalance && <p className="text-xs text-muted-foreground">Available Balance: {maxAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })} {selectedCoin}</p>}</div>
        <Button type="submit" className="w-full" disabled={!selectedCoin || !amount}>Continue</Button>
      </form>}
      {step === 'destination' && <form onSubmit={proceedToNotice} className="mt-3 space-y-4"><p className="text-sm">Enter the withdrawal destination for <strong>{selectedCoin}</strong>.</p><div className="space-y-2"><Label htmlFor="destination-address">{selectedCoin} Withdrawal Address</Label><Input id="destination-address" value={destinationAddress} onChange={event => setDestinationAddress(event.target.value)} placeholder="Wallet address" required /></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('amount')}>Back</Button><Button type="submit" className="flex-1">Continue</Button></div></form>}
      {step === 'demo-deposit' && <div className="mt-3 space-y-4"><Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Review Required — No Payment Needed</AlertTitle><AlertDescription>Confirm the configured deposit destination and withdrawal details before submitting your request. No funds are collected at this step.</AlertDescription></Alert><div className="rounded-xl border border-slate-700 bg-slate-950 p-4 shadow-lg"><div className="space-y-3"><div><p className="text-xs font-medium uppercase tracking-wider text-slate-400">Deposit Network</p><p className="mt-1 text-sm font-medium text-slate-100">{depositAddress?.network}</p></div><div><p className="text-xs font-medium uppercase tracking-wider text-slate-400">Deposit Address</p><div className="mt-2 flex items-start gap-3"><p className="min-w-0 flex-1 break-all font-mono text-base leading-relaxed text-white">{depositAddress?.address}</p><Button type="button" variant="secondary" size="sm" className="shrink-0 gap-2" onClick={copyDepositAddress}><Copy className="h-4 w-4" />{addressCopied ? 'Copied!' : 'Copy'}</Button></div></div></div></div><div className="rounded-lg border p-3 text-sm"><p><strong>Asset:</strong> {selectedCoin}</p><p><strong>Withdrawal Amount:</strong> {amount} {selectedCoin}</p><p className="break-all"><strong>Withdrawal Destination:</strong> {destinationAddress}</p><p><strong>Review Amount:</strong> $4,000</p></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setStep('destination')}>Back</Button><Button type="button" className="flex-1" onClick={submitRequest}>Submit Request</Button></div></div>}
      {step === 'pending' && <div className="mt-3 space-y-4"><Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>Request Submitted</AlertTitle><AlertDescription>Your withdrawal request is pending confirmation. Track its status below.</AlertDescription></Alert><p className="text-sm">Deposit Review: <strong>{currentDeposit?.status === 'confirmed' ? 'Confirmed' : 'Pending Review'}</strong></p><p className="text-sm">Withdrawal: <strong>{currentWithdrawal?.status === 'ready' ? 'Ready' : 'Pending Review'}</strong></p><Button className="w-full" onClick={() => close(false)}>Done</Button></div>}
      <p className="mt-3 border-t pt-3 text-center text-xs text-muted-foreground">Testnet Preview</p>
    </DialogContent>
  </Dialog>;
};
export default WithdrawModal;
