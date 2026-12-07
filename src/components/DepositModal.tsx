import React, { useState, useEffect } from 'react';
import { X, QrCode, Copy, Check, Clock, CheckCircle2, XCircle, ArrowUpRight } from 'lucide-react';
import { User, DepositRequest } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface DepositModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onDepositSubmitted: (newDeposit: DepositRequest) => void;
  initialTab?: 'DEPOSIT' | 'HISTORY';
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  user,
  onClose,
  onDepositSubmitted,
  initialTab = 'DEPOSIT',
}) => {
  const [activeTab, setActiveTab] = useState<'DEPOSIT' | 'HISTORY'>(initialTab);
  const [method, setMethod] = useState<'UPI' | 'USDT'>('UPI');
  const [amount, setAmount] = useState<number>(1000);
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [history, setHistory] = useState<DepositRequest[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const config = storage.getConfig();

  const fetchUserDeposits = async () => {
    if (!user) return;
    const cleanMobile = (user.mobile || '').replace(/\D/g, '').slice(-10);
    const localList = storage.getDeposits(user.id, user.mobile);
    try {
      const res = await fetch(`/api/deposits?userId=${user.id}&mobile=${user.mobile || ''}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          // Permanent retention: merge server and local without dropping history
          const map = new Map<string, DepositRequest>();
          data.forEach((d: DepositRequest) => {
            if (d && d.id) map.set(d.id, d);
          });
          localList.forEach((d: DepositRequest) => {
            if (d && d.id && !map.has(d.id)) map.set(d.id, d);
          });
          const merged = Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setHistory(merged);
          return;
        }
      }
    } catch {}
    setHistory(localList);
  };

  useEffect(() => {
    if (user && isOpen) {
      fetchUserDeposits();
      const timer = setInterval(fetchUserDeposits, 2500);
      return () => clearInterval(timer);
    }
  }, [user, isOpen, activeTab]);

  if (!isOpen) return null;

  const quickAmounts = [500, 1000, 2000, 5000, 10000, 25000, 50000];

  const handleCopy = (text: string, fieldName: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      sound.playClick();
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleSubmitDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!user) {
      setErrorMessage('कृपया पहले लॉगिन करें (Please login to deposit)');
      return;
    }

    if (amount < 100) {
      setErrorMessage('न्यूनतम डिपॉजिट राशि ₹100 है (Minimum deposit is ₹100)');
      return;
    }

    const cleanUtr = utrNumber.trim();
    if (cleanUtr.length < 8) {
      setErrorMessage('कृपया मान्य 12-अंकों का UPI UTR या ट्रांसक्शन हैश दर्ज करें');
      return;
    }

    setIsSubmitting(true);
    sound.playClick();

    setTimeout(() => {
      const newDep = storage.submitDeposit({
        userId: user.id,
        username: user.username,
        mobile: user.mobile,
        amount,
        method: method === 'UPI' ? 'UPI' : 'USDT',
        utr: cleanUtr,
      });

      setIsSubmitting(false);
      sound.playSuccess();
      setSuccessMessage('डिपॉजिट अनुरोध सफलतापूर्वक सबमिट हो गया! एडमिन अनुमोदन के बाद राशि वॉलेट में जुड़ेगी।');
      setUtrNumber('');
      onDepositSubmitted(newDep);

      // Refresh history and switch to history tab so user sees it immediately
      setHistory(storage.getDeposits(user.id, user.mobile));
      setTimeout(() => {
        setActiveTab('HISTORY');
        setSuccessMessage('');
      }, 1500);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0c121d] border border-slate-800 p-6 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Glow */}
        <div className="absolute top-0 left-1/4 w-48 h-24 bg-emerald-500/10 blur-3xl pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {/* Header with Title & Tab Switcher */}
        <div className="mb-4">
          <h2 className="text-xl font-black text-white">Wallet Deposit</h2>
          <p className="text-xs text-slate-400">
            वॉलेट में फंड जोड़ें और सभी ट्रांजैक्शन की स्थिति देखें
          </p>

          {/* Tab Switcher: Deposit Funds vs Deposit History */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#080d14] border border-slate-800 mt-3">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('DEPOSIT');
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'DEPOSIT'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              डिपॉजिट (Add Funds)
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('HISTORY');
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              डिपॉजिट हिस्ट्री ({history.length})
            </button>
          </div>
        </div>

        {/* TAB 1: ADD FUNDS */}
        {activeTab === 'DEPOSIT' ? (
          <div className="overflow-y-auto pr-1 space-y-4 flex-1">
            {successMessage && (
              <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs text-center font-medium">
                {successMessage}
              </div>
            )}
            {errorMessage && (
              <div className="p-3 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs text-center">
                {errorMessage}
              </div>
            )}

            {/* Payment Method Selector: UPI vs USDT */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMethod('UPI');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  method === 'UPI'
                    ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400 font-bold'
                    : 'border-slate-800 bg-[#080d14] text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-sm">🇮🇳 UPI / QR Code</div>
                <div className="text-[10px] text-slate-400 mt-0.5">PhonePe / GPay / Paytm</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMethod('USDT');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  method === 'USDT'
                    ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400 font-bold'
                    : 'border-slate-800 bg-[#080d14] text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-sm">₮ USDT (TRC-20)</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Rate: 1 USDT = ₹{config.usdtRateInr}</div>
              </button>
            </div>

            {/* Quick Amount Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                डिपॉजिट राशि चुनें (Select Amount)
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAmount(amt);
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-mono font-bold transition-all border ${
                      amount === amt
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                        : 'bg-[#080d14] text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              {/* Custom amount input */}
              <div className="flex items-center rounded-2xl bg-[#080d14] border border-slate-800 focus-within:border-emerald-500 px-3.5 py-2">
                <span className="text-emerald-400 font-mono font-bold text-base mr-2">₹</span>
                <input
                  type="number"
                  min={100}
                  step={50}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="Or enter custom amount"
                  className="w-full bg-transparent text-sm text-white font-mono font-bold focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Details Card (QR or USDT) */}
            <div className="p-4 rounded-2xl bg-[#080d14] border border-slate-800 text-center space-y-3">
              {method === 'UPI' ? (
                <>
                  <div className="text-xs font-bold text-slate-300">
                    स्कैन करके भुगतान करें (Scan & Pay)
                  </div>

                  {/* Synthetic UPI QR Code Graphic */}
                  <div className="w-44 h-44 mx-auto bg-white p-2.5 rounded-2xl shadow-lg shadow-black/60 flex flex-col items-center justify-center relative">
                    <QrCode size={130} className="text-black" />
                    <div className="text-[10px] font-bold text-black mt-1 uppercase tracking-wider font-mono">
                      WATCHPAY UPI
                    </div>
                  </div>

                  {/* Copy UPI ID */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                    <span className="text-slate-400 font-mono truncate">{config.depositUpiId}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.depositUpiId, 'upi')}
                      className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 shrink-0 ml-2"
                    >
                      {copiedField === 'upi' ? (
                        <>
                          <Check size={14} /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy UPI
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-slate-300">
                    USDT TRC-20 जमा पता (Deposit Address)
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 break-all text-xs font-mono text-emerald-400">
                    {config.usdtTrc20Address}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(config.usdtTrc20Address, 'usdt')}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copiedField === 'usdt' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedField === 'usdt' ? 'Address Copied!' : 'Copy TRC20 Address'}</span>
                  </button>

                  <div className="text-[11px] text-slate-400">
                    Equivalent USDT: <span className="text-white font-mono font-bold">{(amount / config.usdtRateInr).toFixed(2)} USDT</span>
                  </div>
                </>
              )}
            </div>

            {/* Submission Form: Enter UTR / Ref Number */}
            <form onSubmit={handleSubmitDeposit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  12-अंकों का UTR / ट्रांसक्शन ID दर्ज करें
                </label>
                <input
                  type="text"
                  placeholder="e.g. 428819203912 or Blockchain Hash"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#080d14] border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-black font-extrabold text-sm tracking-wider uppercase shadow-lg shadow-emerald-500/30 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>SUBMIT DEPOSIT (₹{amount.toLocaleString('en-IN')})</span>
                    <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* TAB 2: DEPOSIT HISTORY - Matches screenshot Transactions list */
          <div className="overflow-y-auto pr-1 space-y-2.5 flex-1">
            {history.length === 0 ? (
              <div className="text-center py-12 rounded-2xl bg-[#080d14] border border-slate-800 text-slate-400 space-y-2">
                <Clock size={32} className="mx-auto text-slate-600" />
                <p className="text-xs">No deposit transactions recorded yet</p>
              </div>
            ) : (
              history.map((item) => {
                const isApproved = item.status === 'APPROVED';
                const isRejected = item.status === 'REJECTED';

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800/80 hover:border-slate-700 space-y-2 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isApproved
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : isRejected
                              ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {isApproved ? (
                            <CheckCircle2 size={18} />
                          ) : isRejected ? (
                            <XCircle size={18} />
                          ) : (
                            <Clock size={18} />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>Deposit {item.method}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              (UTR: {item.utr.slice(-6)})
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{item.createdAt}</div>
                        </div>
                      </div>

                      {/* Amount and Status Tag */}
                      <div className="text-right">
                        <div className="text-sm font-black text-white font-mono">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isApproved
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30'
                              : isRejected
                              ? 'bg-red-950/80 text-red-400 border border-red-500/30'
                              : 'bg-amber-950/80 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending Review'}
                        </span>
                      </div>
                    </div>

                    {item.reviewNote && (
                      <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                        Admin Note: {item.reviewNote}
                      </div>
                    )}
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
