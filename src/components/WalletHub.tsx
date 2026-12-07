import React from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Building2,
  Clock,
  Sparkles,
  TrendingUp,
  Percent,
} from 'lucide-react';
import { User } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface WalletHubProps {
  user: User | null;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenBanks: () => void;
}

export const WalletHub: React.FC<WalletHubProps> = ({
  user,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenBanks,
}) => {
  const config = storage.getConfig();
  const balance = user?.balance ?? 0;
  const [deposits, setDeposits] = React.useState<any[]>(() =>
    user ? storage.getDeposits(user.id).filter((d) => d.userId === user.id || (user.mobile && d.mobile === user.mobile)) : []
  );
  const [withdrawals, setWithdrawals] = React.useState<any[]>(() =>
    user ? storage.getWithdrawals(user.id).filter((w) => w.userId === user.id || (user.mobile && w.mobile === user.mobile)) : []
  );

  React.useEffect(() => {
    if (!user) return;
    const fetchLedger = async () => {
      try {
        const [dRes, wRes] = await Promise.all([
          fetch(`/api/deposits?userId=${user.id}`),
          fetch(`/api/withdrawals?userId=${user.id}`),
        ]);
        if (dRes.ok) {
          const dData = await dRes.json();
          if (Array.isArray(dData)) {
            setDeposits(dData.filter((d) => d.userId === user.id || (user.mobile && d.mobile === user.mobile)));
          }
        }
        if (wRes.ok) {
          const wData = await wRes.json();
          if (Array.isArray(wData)) {
            setWithdrawals(wData.filter((w) => w.userId === user.id || (user.mobile && w.mobile === user.mobile)));
          }
        }
      } catch {}
    };
    fetchLedger();
    const timer = setInterval(fetchLedger, 3000);
    return () => clearInterval(timer);
  }, [user]);

  // Combine and sort recent transactions strictly for this user ID
  const combinedTransactions = [
    ...deposits.map((d) => ({
      id: d.id,
      title: `Deposit (${d.method})`,
      amount: d.amount,
      type: 'DEPOSIT' as const,
      status: d.status,
      date: d.createdAt,
      ref: `UTR: ${d.utr ? d.utr.slice(-6) : 'N/A'}`,
    })),
    ...withdrawals.map((w) => ({
      id: w.id,
      title: `Withdrawal (${w.bankDetails?.bankName || 'Bank'})`,
      amount: w.amount,
      type: 'WITHDRAWAL' as const,
      status: w.status,
      date: w.createdAt,
      ref: `A/C: ••••${w.bankDetails?.accountNumber ? w.bankDetails.accountNumber.slice(-4) : 'XXXX'}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-white">Wallet Hub</h1>
        <button
          onClick={() => {
            sound.playClick();
            onOpenBanks();
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-emerald-400 hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <Building2 size={14} />
          <span>Bank Accounts</span>
        </button>
      </div>

      {/* Main Gold-Accent Wallet Card */}
      <div className="relative rounded-3xl bg-gradient-to-tr from-[#131c26] via-[#0f1722] to-[#1a2533] border border-amber-500/30 p-6 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Liquid Balance
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Sparkles size={12} className="text-amber-400" />
              <span>Up to 8% Guaranteed Bonus</span>
            </span>
          </div>

          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-3xl text-emerald-400 font-bold">₹</span>
            <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Quick Dual Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                sound.playClick();
                onOpenDeposit();
              }}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <ArrowUpRight size={16} />
              <span>DEPOSIT</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenWithdraw();
              }}
              className="py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-extrabold text-xs uppercase tracking-wider active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <ArrowDownLeft size={16} />
              <span>WITHDRAWAL</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 Metric Pills - Real values per user ID */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-2xl bg-[#0c121d] border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Dep</span>
          <span className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5 block">
            ₹{(user?.totalDeposit || 0).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#0c121d] border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Withdrawn</span>
          <span className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5 block">
            ₹{(user?.totalWithdrawal || 0).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#0c121d] border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cashback Earned</span>
          <span className="text-xs sm:text-sm font-bold text-emerald-400 font-mono mt-0.5 block">
            ₹{(user?.totalCommission || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Unified Transactions Feed */}
      <div className="rounded-3xl bg-[#0c121d] border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            All Transactions & Ledger
          </h2>
          <span className="text-[11px] text-slate-400 font-mono">
            {combinedTransactions.length} Total
          </span>
        </div>

        {combinedTransactions.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No transactions yet. Deposit or claim orders to start earning.
          </div>
        ) : (
          <div className="space-y-2">
            {combinedTransactions.map((tx) => {
              const isDeposit = tx.type === 'DEPOSIT';
              const isApproved = tx.status === 'APPROVED';
              const isRejected = tx.status === 'REJECTED';

              return (
                <div
                  key={tx.id}
                  className="p-3 rounded-2xl bg-[#080d14] border border-slate-800/80 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isDeposit
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {isDeposit ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{tx.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {tx.ref} • {tx.date}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-xs font-black font-mono ${
                        isDeposit ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {isDeposit ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full ${
                        isApproved
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                          : isRejected
                          ? 'bg-red-950 text-red-400 border border-red-500/30'
                          : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
