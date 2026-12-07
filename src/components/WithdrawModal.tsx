import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  AlertTriangle,
  Info,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowDownLeft,
} from 'lucide-react';
import { User, BankDetails, WithdrawalRequest } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface WithdrawModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onWithdrawalSubmitted: (req: WithdrawalRequest) => void;
  initialTab?: 'FORM' | 'HISTORY';
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  user,
  onClose,
  onWithdrawalSubmitted,
  initialTab = 'FORM',
}) => {
  const [activeTab, setActiveTab] = useState<'FORM' | 'HISTORY'>(initialTab);

  // Dynamic quick amounts: 100, 300, 1000, 2000, 4000, 5000, 6000, 8000, 10000
  const dynamicAmounts = [100, 300, 1000, 2000, 4000, 5000, 6000, 8000, 10000];

  const [amountInput, setAmountInput] = useState<string>('1000');
  const [accountHolder, setAccountHolder] = useState('Rajesh Sharma');
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');

  const [history, setHistory] = useState<WithdrawalRequest[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const currentBalance = user?.balance ?? 0;

  const fetchUserWithdrawals = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/withdrawals?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setHistory(data.filter((w) => w.userId === user.id || (user.mobile && w.mobile === user.mobile)));
          return;
        }
      }
    } catch {}
    setHistory(storage.getWithdrawals(user.id).filter((w) => w.userId === user.id || (user.mobile && w.mobile === user.mobile)));
  };

  useEffect(() => {
    if (user && isOpen) {
      fetchUserWithdrawals();
      const saved = storage.getBankDetails(user.id);
      if (saved.length > 0) {
        setAccountHolder(saved[0].accountHolder);
        setBankName(saved[0].bankName);
        setAccountNumber(saved[0].accountNumber);
        setIfsc(saved[0].ifsc);
      }
      const timer = setInterval(fetchUserWithdrawals, 2500);
      return () => clearInterval(timer);
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const numericAmount = parseFloat(amountInput) || 0;
  const isInsufficient = currentBalance < numericAmount || currentBalance <= 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!user) {
      setErrorMessage('Please login to withdraw funds');
      return;
    }

    if (numericAmount <= 0) {
      setErrorMessage('Please enter a valid amount');
      return;
    }

    if (numericAmount < 100) {
      setErrorMessage('Minimum withdrawal amount is ₹100');
      return;
    }

    if (currentBalance < numericAmount) {
      setErrorMessage(`Insufficient balance. Available: ₹${currentBalance.toFixed(2)}`);
      return;
    }

    if (!accountHolder.trim()) {
      setErrorMessage('Please enter account holder name');
      return;
    }
    if (accountNumber.length < 8) {
      setErrorMessage('Please enter a valid account number');
      return;
    }
    if (ifsc.length !== 11) {
      setErrorMessage('IFSC code must be 11 characters (e.g., SBIN0001234)');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const bankDetails: BankDetails = {
      id: `bank_${Date.now()}`,
      userId: user.id,
      accountHolder: accountHolder.trim().toUpperCase(),
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      ifsc: ifsc.trim().toUpperCase(),
      isDefault: true,
      createdAt: new Date().toISOString(),
    };

    const res = storage.submitWithdrawal({
      userId: user.id,
      username: user.username,
      mobile: user.mobile,
      amount: numericAmount,
      bankDetails,
    });

    setIsSubmitting(false);

    if (res.success && res.request) {
      sound.playSuccess();
      setSuccessMessage(`₹${numericAmount.toLocaleString('en-IN')} निकासी अनुरोध तुरंत दर्ज हुआ! आपके वॉलेट से राशि काट ली गई है।`);
      onWithdrawalSubmitted(res.request);
      setHistory(storage.getWithdrawals(user.id));
      setTimeout(() => {
        setActiveTab('HISTORY');
        setSuccessMessage('');
      }, 900);
    } else {
      sound.playSoldOut();
      setErrorMessage(res.error || 'Failed to submit withdrawal request.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#090e18] border border-slate-800 p-5 shadow-2xl overflow-hidden max-h-[94vh] flex flex-col text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {/* Header - EXACT MATCH TO VIDEO 00:33 */}
        <div className="mb-3 pr-8">
          <div className="flex items-center gap-2">
            <span className="text-xl">💸</span>
            <h2 className="text-xl font-black text-white">Withdraw Funds</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Choose your payout method and submit a request.
          </p>

          {/* Form vs History sub-toggle */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#05080f] border border-slate-800 mt-2.5">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('FORM');
              }}
              className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'FORM'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Withdraw Funds
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('HISTORY');
              }}
              className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Withdrawal History ({history.length})
            </button>
          </div>
        </div>

        {activeTab === 'FORM' ? (
          <div className="overflow-y-auto pr-1 space-y-3.5 flex-1">
            {successMessage && (
              <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs text-center font-bold">
                {successMessage}
              </div>
            )}
            {errorMessage && (
              <div className="p-3 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs text-center">
                {errorMessage}
              </div>
            )}

            {/* 1. AVAILABLE BALANCE CARD - EXACT MATCH TO VIDEO 00:33 */}
            <div className="rounded-2xl bg-[#0c121e] border border-slate-800 p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                AVAILABLE BALANCE
              </span>
              <div className="text-3xl font-black text-[#00E676] font-mono tracking-tight">
                ₹{currentBalance.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-400">
                Funds will be deducted immediately upon request.
              </p>
            </div>

            {/* 2. INSUFFICIENT BALANCE WARNING - EXACT MATCH TO VIDEO 00:33 */}
            {isInsufficient && (
              <div className="p-3 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-start gap-2.5">
                <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Insufficient balance. Please earn some balance before requesting a withdrawal.
                </span>
              </div>
            )}

            {/* 3. METHOD BANNER: Bank Transfer Only as requested */}
            <div className="py-2.5 px-3.5 rounded-2xl bg-[#0c121e] border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <Building2 size={16} className="text-emerald-400" />
                <span className="text-white">Bank Account Transfer</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">
                IMPS / NEFT
              </span>
            </div>

            {/* 4. DETAILS SECTION */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 size={14} className="text-emerald-400" />
                <span>BANK ACCOUNT DETAILS</span>
              </div>

              {/* Account Holder Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Account Holder Name
                </label>
                <div className="flex items-center rounded-2xl bg-[#060a12] border border-slate-800 px-3.5 py-2.5 focus-within:border-emerald-500">
                  <span className="text-slate-500 text-xs mr-2">👤</span>
                  <input
                    type="text"
                    placeholder="e.g., Rajesh Sharma"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Bank Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bank Name
                </label>
                <div className="flex items-center rounded-2xl bg-[#060a12] border border-slate-800 px-3.5 py-2.5 focus-within:border-emerald-500">
                  <span className="text-slate-500 text-xs mr-2">🏛️</span>
                  <input
                    type="text"
                    placeholder="e.g., State Bank of India"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Account Number
                </label>
                <div className="flex items-center rounded-2xl bg-[#060a12] border border-slate-800 px-3.5 py-2.5 focus-within:border-emerald-500">
                  <span className="text-slate-500 text-xs mr-2">💳</span>
                  <input
                    type="text"
                    placeholder="Enter your account number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {/* IFSC Code */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  IFSC Code
                </label>
                <div className="flex items-center rounded-2xl bg-[#060a12] border border-slate-800 px-3.5 py-2.5 focus-within:border-emerald-500">
                  <span className="text-slate-500 text-xs mr-2">🏢</span>
                  <input
                    type="text"
                    maxLength={11}
                    placeholder="E.G., SBIN0001234"
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none uppercase font-mono"
                    required
                  />
                </div>
              </div>

              {/* 5. Dynamic Amount Selection Chips - requested:
                  300, 1000, 2000, 4000, 5000, 6000, 8000, 10000 */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs font-semibold text-slate-300">
                  Quick Amount (₹)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {dynamicAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setAmountInput(amt.toString());
                      }}
                      className={`py-2 px-1 rounded-xl text-xs font-mono font-bold transition-all border ${
                        numericAmount === amt
                          ? 'bg-[#009e52] text-white border-emerald-400'
                          : 'bg-[#060a12] text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              {/* 6. Withdrawal Amount Input - EXACT MATCH TO VIDEO 00:35 */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Withdrawal Amount (₹)
                </label>
                <div className="flex items-center rounded-2xl bg-[#060a12] border border-slate-800 px-3.5 py-2.5 focus-within:border-emerald-500">
                  <span className="text-slate-500 text-xs font-mono mr-2">₹</span>
                  <input
                    type="number"
                    min={100}
                    placeholder="Enter amount (min ₹100)"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none font-mono font-bold"
                    required
                  />
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
                  <span>⚡ Max available:</span>
                  <span className="text-white font-bold">₹{currentBalance.toFixed(2)}</span>
                </div>
              </div>

              {/* 7. Submit Button - EXACT MATCH TO VIDEO 00:35 */}
              <button
                type="submit"
                disabled={isSubmitting || isInsufficient}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#009e52] hover:bg-[#00b55e] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-600/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Submit Bank Withdrawal</span>
                  </>
                )}
              </button>

              {/* 8. Bank transfer note - EXACT MATCH TO VIDEO 00:36 */}
              <div className="p-3 rounded-2xl bg-[#0b121e] border border-slate-800/90 text-[11px] text-slate-400 flex items-start gap-2 leading-relaxed">
                <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
                <span>
                  Bank transfers are usually processed within 4-5 minutes. Please double-check your account details before submitting.
                </span>
              </div>
            </form>
          </div>
        ) : (
          /* WITHDRAWAL HISTORY TAB */
          <div className="overflow-y-auto pr-1 space-y-2.5 flex-1">
            {history.length === 0 ? (
              <div className="text-center py-12 rounded-2xl bg-[#0c121e] border border-slate-800 text-slate-400 space-y-2">
                <Clock size={32} className="mx-auto text-slate-600" />
                <p className="text-xs">No withdrawal requests found</p>
              </div>
            ) : (
              history.map((item) => {
                const isApproved = item.status === 'APPROVED';
                const isRejected = item.status === 'REJECTED';

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#0c121e] border border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">
                          Withdrawal to {item.bankDetails.bankName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          A/C ••••{item.bankDetails.accountNumber.slice(-4)} • {item.createdAt}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-black text-white font-mono">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isApproved
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                              : isRejected
                              ? 'bg-red-950 text-red-400 border border-red-500/30'
                              : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Processing'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
