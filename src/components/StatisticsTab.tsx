import React, { useState } from 'react';
import { TrendingUp, RefreshCw, DollarSign, Wallet, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react';
import { User, PlatformConfig } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface StatisticsTabProps {
  user: User | null;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
}

export const StatisticsTab: React.FC<StatisticsTabProps> = ({
  user,
  onOpenDeposit,
  onOpenWithdraw,
}) => {
  const config = storage.getConfig();
  const [sellingActive, setSellingActive] = useState(true);

  const balance = user?.balance ?? 0;
  const totalCommission = user?.totalCommission ?? 255.6;
  const totalDeposit = user?.totalDeposit ?? 5680;
  const totalWithdrawal = user?.totalWithdrawal ?? 6071;

  const handleToggleSelling = () => {
    sound.playClick();
    setSellingActive(!sellingActive);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-4 pb-24">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-white">Statistics</h1>
        <span className="text-xs font-mono text-slate-400">
          {new Date().toLocaleDateString('en-GB')}
        </span>
      </div>

      {/* TOP CASHBACK CARD - EXACT MATCH TO SCREENSHOT (Cashback 5.9%) */}
      <div className="relative rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-5 shadow-2xl overflow-hidden text-white">
        {/* Background decorative circles & bar chart illustration */}
        <div className="absolute right-4 top-4 flex items-end gap-1.5 opacity-40 pointer-events-none">
          <div className="w-4 h-8 bg-white/50 rounded-t-sm"></div>
          <div className="w-4 h-16 bg-white/70 rounded-t-sm"></div>
          <div className="w-4 h-24 bg-white/90 rounded-t-sm"></div>
          <div className="w-4 h-14 bg-white/60 rounded-t-sm"></div>
          <div className="w-4 h-20 bg-white/80 rounded-t-sm"></div>
        </div>
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-yellow-400/30 blur-2xl pointer-events-none"></div>

        <div className="relative z-10">
          <span className="text-sm font-semibold tracking-wide text-emerald-100">Cashback</span>
          <div className="text-4xl font-black tracking-tight mt-0.5 mb-4 font-mono">
            {config.cashbackRate}%
          </div>

          {/* Triple Metric Grid inside Green Card */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10">
              <span className="text-[11px] text-emerald-100/90 font-medium block">Balance</span>
              <span className="text-xl font-black font-mono tracking-tight">
                ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-emerald-100/90 font-medium">Reward</span>
                <span className="text-sm font-bold font-mono">
                  ₹{totalCommission.toLocaleString('en-IN', { minimumFractionDigits: 1 })}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-emerald-100/90 font-medium">Pending</span>
                <span className="text-sm font-bold font-mono">₹0.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Section Grid - EXACT MATCH TO SCREENSHOT */}
      <div className="rounded-3xl bg-[#0c121d] border border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-3.5 bg-emerald-400 rounded-full"></span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Statistics Overview</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Balance card */}
          <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Wallet size={13} />
              </div>
              <span>Balance</span>
            </div>
            <div className="text-base font-black text-white font-mono">
              ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Sell card */}
          <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <TrendingUp size={13} />
              </div>
              <span>Total Payouts</span>
            </div>
            <div className="text-base font-black text-white font-mono">
              ₹{totalWithdrawal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Deposit card */}
          <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <DollarSign size={13} />
              </div>
              <span>Deposit</span>
            </div>
            <div className="text-base font-black text-white font-mono">
              ₹{totalDeposit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Commission card */}
          <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <div className="w-6 h-6 rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center">
                <RefreshCw size={13} />
              </div>
              <span>Commission</span>
            </div>
            <div className="text-base font-black text-emerald-400 font-mono">
              ₹{totalCommission.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Payment & Real-Time Exchange Rates - EXACT MATCH TO SCREENSHOT */}
      <div className="rounded-3xl bg-[#0c121d] border border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-3.5 bg-emerald-400 rounded-full"></span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Payment & Rates</h2>
        </div>

        {/* Real Time Exchange Rates banner */}
        <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs">
          <span className="text-emerald-300 font-medium">Real Time Exchange Rates (INR/USDT)</span>
          <span className="text-emerald-400 font-black font-mono text-sm px-2 py-0.5 rounded bg-emerald-900/60">
            {config.usdtRateInr}
          </span>
        </div>

        {/* 4-quadrant in process / commission table */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <span className="text-slate-400 block text-[11px]">In Process Amount</span>
            <span className="text-sm font-bold text-white font-mono mt-0.5 block">₹0.00</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <span className="text-slate-400 block text-[11px]">In Process Orders</span>
            <span className="text-sm font-bold text-white font-mono mt-0.5 block">0</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <span className="text-slate-400 block text-[11px]">Commission Rate</span>
            <span className="text-sm font-bold text-emerald-400 font-mono mt-0.5 block">
              {config.cashbackRate}%
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[#080d14] border border-slate-800/80">
            <span className="text-slate-400 block text-[11px]">Estimated Income</span>
            <span className="text-sm font-bold text-white font-mono mt-0.5 block">₹0.00</span>
          </div>
        </div>

        {/* Closed Selling / Active Selling Button matching screenshot */}
        <button
          onClick={handleToggleSelling}
          className={`w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm tracking-wider uppercase transition-all shadow-lg active:scale-95 ${
            sellingActive
              ? 'bg-amber-400 hover:bg-amber-300 text-black shadow-amber-500/20'
              : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
          }`}
        >
          {sellingActive ? 'Closed Selling' : 'Open Selling'}
        </button>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => {
            sound.playClick();
            onOpenDeposit();
          }}
          className="py-3 px-4 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all"
        >
          <span>Deposit Funds</span>
          <ArrowUpRight size={15} />
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenWithdraw();
          }}
          className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all"
        >
          <span>Withdraw</span>
        </button>
      </div>
    </div>
  );
};
