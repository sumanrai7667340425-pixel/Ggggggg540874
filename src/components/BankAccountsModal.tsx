import React, { useState, useEffect } from 'react';
import { X, Building2, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { BankDetails, User } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface BankAccountsModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
}

export const BankAccountsModal: React.FC<BankAccountsModalProps> = ({
  isOpen,
  user,
  onClose,
}) => {
  const [banks, setBanks] = useState<BankDetails[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Form
  const [accountHolder, setAccountHolder] = useState('');
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setBanks(storage.getBankDetails(user.id));
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) return;
    if (!accountHolder.trim()) {
      setError('Please enter account holder name');
      return;
    }
    if (accountNumber.length < 8) {
      setError('Please enter a valid account number');
      return;
    }
    if (ifsc.length !== 11) {
      setError('IFSC code must be 11 characters');
      return;
    }

    sound.playSuccess();
    storage.saveBankDetails({
      userId: user.id,
      accountHolder: accountHolder.trim().toUpperCase(),
      bankName,
      accountNumber,
      ifsc: ifsc.trim().toUpperCase(),
      upiId: upiId.trim() || undefined,
      isDefault: banks.length === 0,
    });

    setBanks(storage.getBankDetails(user.id));
    setShowForm(false);
    setAccountHolder('');
    setAccountNumber('');
    setIfsc('');
    setUpiId('');
  };

  const handleDeleteBank = (bankId: string) => {
    if (!user) return;
    sound.playClick();
    storage.deleteBankDetails(bankId, user.id);
    setBanks(storage.getBankDetails(user.id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0c121d] border border-slate-800 p-6 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-center justify-between mb-4 pr-8">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Bank Accounts</h2>
              <p className="text-xs text-slate-400">निकासी के लिए बैंक खाते प्रबंधित करें</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setShowForm(!showForm);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1 transition-all"
          >
            <Plus size={14} />
            <span>Add Bank</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {showForm && (
            <form onSubmit={handleSaveBank} className="p-4 rounded-2xl bg-[#080d14] border border-emerald-500/30 space-y-3">
              <h3 className="text-xs font-bold text-emerald-400">नया बैंक खाता जोड़ें</h3>
              {error && <div className="text-xs text-red-400">{error}</div>}

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">खाताधारक का नाम</label>
                <input
                  type="text"
                  placeholder="e.g. MANOJ KUMAR"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">बैंक का नाम</label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">खाता संख्या</label>
                <input
                  type="text"
                  placeholder="Account Number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">IFSC Code (11 digits)</label>
                <input
                  type="text"
                  maxLength={11}
                  placeholder="e.g. SBIN0001429"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white uppercase font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">UPI ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 7667340425@ybl"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase"
              >
                Save Bank Details
              </button>
            </form>
          )}

          {banks.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">
              No saved bank accounts. Click "+ Add Bank" above.
            </div>
          ) : (
            banks.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800 flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{b.bankName}</span>
                    {b.isDefault && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 text-[9px] font-bold">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    A/C: ••••{b.accountNumber.slice(-4)} • IFSC: {b.ifsc}
                  </div>
                  <div className="text-[10px] text-slate-500 uppercase">{b.accountHolder}</div>
                </div>

                <button
                  onClick={() => handleDeleteBank(b.id)}
                  className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                  title="Remove Bank"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
