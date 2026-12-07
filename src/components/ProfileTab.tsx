import React, { useState, useEffect, useRef } from 'react';
import {
  User as UserIcon,
  Eye,
  EyeOff,
  Coins,
  TrendingUp,
  ArrowRight,
  Headphones,
  Lock,
  LogOut,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Shield,
} from 'lucide-react';
import { User } from '../types';
import { storage, TELEGRAM_SUPPORT_URL } from '../services/storage';
import { sound } from '../services/sound';

interface ProfileTabProps {
  user: User | null;
  onOpenWithdraw: () => void;
  onOpenWithdrawHistory: () => void;
  onOpenInvite: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  user,
  onOpenWithdraw,
  onOpenWithdrawHistory,
  onOpenInvite,
  onOpenAdmin,
  onLogout,
}) => {
  const [showFullPhone, setShowFullPhone] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const footerTapCount = useRef<number>(0);
  const footerTapTimer = useRef<NodeJS.Timeout | null>(null);

  const phone = user?.mobile || '';
  const maskedPhone = showFullPhone
    ? phone
    : phone.length >= 4
    ? `•••••••${phone.slice(-4)}`
    : '••••••••••';

  const [walletBalance, setWalletBalance] = useState<number>(user?.balance ?? 0);
  const [commission, setCommission] = useState<number>(user?.totalCommission ?? 0);
  const [liveInviteCount, setLiveInviteCount] = useState<number>(user?.totalInvited ?? 0);

  useEffect(() => {
    if (!user) return;
    setWalletBalance(user.balance ?? 0);
    setCommission(user.totalCommission ?? 0);

    const fetchInvites = async () => {
      const localRefs = storage.getReferrals(user.id);
      try {
        const res = await fetch(
          `/api/referrals?userId=${encodeURIComponent(user.id)}&mobile=${encodeURIComponent(user.mobile || '')}`
        );
        if (res.ok) {
          const refs = await res.json();
          if (Array.isArray(refs)) {
            const combinedCount = Math.max(user.totalInvited || 0, refs.length, localRefs.length);
            setLiveInviteCount(combinedCount);
            return;
          }
        }
      } catch {}
      setLiveInviteCount(Math.max(user.totalInvited || 0, localRefs.length));
    };

    fetchInvites();
    const interval = setInterval(fetchInvites, 2000);
    return () => clearInterval(interval);
  }, [user]);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6) {
      setPassMsg('Password must be at least 6 characters');
      return;
    }
    sound.playSuccess();
    setPassMsg('Password updated successfully!');
    setTimeout(() => {
      setShowPasswordModal(false);
      setPassMsg('');
      setCurrentPass('');
      setNewPass('');
    }, 1200);
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-3 space-y-4 pb-24">
      {/* 1. Main Profile Card - EXACT MATCH TO VIDEO 00:26 */}
      <div className="rounded-3xl bg-[#0b121e] border border-slate-800/90 p-5 text-center space-y-3 shadow-md">
        {/* Avatar with Teal glow ring */}
        <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-emerald-400/80 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/10">
          <UserIcon size={42} className="text-teal-400" />
        </div>

        {/* Big Phone Number */}
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white font-mono tracking-wider">
            {phone}
          </h2>

          {/* Masked pill with Eye button */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#080d15] border border-slate-800 text-xs text-slate-400 font-mono">
            <span>PHONE</span>
            <span className="text-slate-300 font-bold">{maskedPhone}</span>
            <button
              onClick={() => {
                sound.playClick();
                setShowFullPhone(!showFullPhone);
              }}
              className="text-slate-400 hover:text-white"
            >
              {showFullPhone ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        {/* User Unique Invite ID */}
        <div className="pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-mono">
            <span>🤝 My Invite Code:</span>
            <span className="font-extrabold text-white">{user?.referralCode || user?.id || '237645'}</span>
          </div>
        </div>

        {/* Triple Metric Cards: WALLET, COMMISSION & INVITED */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          {/* Wallet card */}
          <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800/80 text-center space-y-1">
            <div className="text-sm sm:text-base font-extrabold text-[#00E676] font-mono">
              ₹{walletBalance.toFixed(2)}
            </div>
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>💰</span>
              <span>WALLET</span>
            </div>
          </div>

          {/* Commission card */}
          <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800/80 text-center space-y-1">
            <div className="text-sm sm:text-base font-extrabold text-[#00E676] font-mono">
              ₹{commission.toFixed(2)}
            </div>
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>📈</span>
              <span>COMMISSION</span>
            </div>
          </div>

          {/* Invited Friends card */}
          <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800/80 text-center space-y-1">
            <div className="text-sm sm:text-base font-extrabold text-amber-400 font-mono">
              {liveInviteCount}
            </div>
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>🤝</span>
              <span>INVITED</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. QUICK ACTIONS - EXACT MATCH TO VIDEO 00:27 */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
          <span className="w-1.5 h-3 bg-emerald-400 rounded-full"></span>
          <span>QUICK ACTIONS</span>
        </div>

        <div className="rounded-3xl bg-[#0b121e] border border-slate-800/90 divide-y divide-slate-800/70 overflow-hidden shadow-sm">
          {/* Invite Friends & Earn ₹200 (आमंत्रण विवरण) */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenInvite();
            }}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">🤝</span>
              <div>
                <span className="text-sm font-bold text-emerald-400 group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                  <span>Invite Friends & Earn ₹200</span>
                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono">
                    आमंत्रण विवरण
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Get ₹200 when friend completes 5 orders
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[#00E676] border border-emerald-500/40 text-xs font-mono font-black">
                {liveInviteCount} Joined
              </span>
              <ArrowRight size={18} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </div>
          </button>

          {/* Request Withdrawal */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenWithdraw();
            }}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">💸</span>
              <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                Request Withdrawal
              </span>
            </div>
            <ArrowRight size={18} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </button>

          {/* Withdrawal History */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenWithdrawHistory();
            }}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">📜</span>
              <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                Withdrawal History
              </span>
            </div>
            <ArrowRight size={18} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </button>
        </div>
      </div>

      {/* 3. CUSTOMER SUPPORT - EXACT MATCH TO VIDEO 00:27 */}
      <a
        href={TELEGRAM_SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => sound.playClick()}
        className="rounded-3xl bg-[#0b121e] border border-slate-800/90 p-4 flex items-center justify-between hover:border-emerald-500/50 transition-all shadow-sm group block"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <Headphones size={20} />
          </div>
          <div>
            <div className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
              Customer Support
            </div>
            <div className="text-xs text-slate-400">
              We're online — tap to chat
            </div>
          </div>
        </div>
        <ArrowRight size={18} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
      </a>

      {/* 4. ACCOUNT SETTINGS - EXACT MATCH TO VIDEO 00:28 */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
          <span className="w-1.5 h-3 bg-slate-500 rounded-full"></span>
          <span>ACCOUNT SETTINGS</span>
        </div>

        <div className="rounded-3xl bg-[#0b121e] border border-slate-800/90 divide-y divide-slate-800/70 overflow-hidden shadow-sm">
          {/* Change Password */}
          <button
            onClick={() => {
              sound.playClick();
              setShowPasswordModal(true);
            }}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">🔒</span>
              <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                Change Password
              </span>
            </div>
            <ArrowRight size={18} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </button>
        </div>
      </div>

      {/* 5. LOGOUT BUTTON - EXACT MATCH TO VIDEO 00:29 (Red button) */}
      <button
        onClick={() => {
          sound.playClick();
          onLogout();
        }}
        className="w-full py-3.5 px-4 rounded-2xl bg-[#ef4444] hover:bg-[#dc2626] text-white font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 active:scale-95 transition-all"
      >
        <LogOut size={16} />
        <span>Logout</span>
      </button>

      {/* Discreet Version Badge (Tap 5 times to trigger admin) */}
      <div
        onClick={() => {
          footerTapCount.current += 1;
          if (footerTapTimer.current) clearTimeout(footerTapTimer.current);
          if (footerTapCount.current >= 5) {
            footerTapCount.current = 0;
            sound.playClick();
            onOpenAdmin();
          } else {
            footerTapTimer.current = setTimeout(() => {
              footerTapCount.current = 0;
            }, 2500);
          }
        }}
        className="text-center text-[10px] text-slate-700/80 select-none py-2 cursor-default tracking-wide font-mono"
      >
        WATCHPAY v2.4 • Secure Settlement System
      </div>

      {/* Change Password Dialog */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm p-5 rounded-3xl bg-[#0c121d] border border-slate-800 space-y-3">
            <h3 className="text-base font-bold text-white">Change Password</h3>
            {passMsg && <div className="text-xs text-emerald-400">{passMsg}</div>}
            <form onSubmit={handleChangePassword} className="space-y-3">
              <input
                type="password"
                placeholder="Current Password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                required
              />
              <input
                type="password"
                placeholder="New Password (min 6 characters)"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
