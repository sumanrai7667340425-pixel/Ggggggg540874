import React, { useState, useEffect } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  Users,
  Gift,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Send,
} from 'lucide-react';
import { User, Referral } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface InviteModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onOpenReferralLink?: (code: string) => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  isOpen,
  user,
  onClose,
  onOpenReferralLink,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [referrals, setReferrals] = useState<Referral[]>([]);

  const fetchLiveReferrals = async () => {
    if (!user) return;
    const localList = storage.getReferrals(user.id);
    try {
      const res = await fetch(`/api/referrals?userId=${encodeURIComponent(user.id)}&mobile=${encodeURIComponent(user.mobile || '')}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const map = new Map<string, Referral>();
          data.forEach((r: Referral) => {
            if (r && r.id) map.set(r.id, r);
          });
          localList.forEach((r: Referral) => {
            if (r && r.id && !map.has(r.id)) {
              const dup = Array.from(map.values()).some(
                (sr) => sr.refereeMobile === r.refereeMobile
              );
              if (!dup) map.set(r.id, r);
            }
          });
          setReferrals(Array.from(map.values()));
          return;
        }
      }
    } catch {}
    setReferrals(localList);
  };

  useEffect(() => {
    if (user && isOpen) {
      fetchLiveReferrals();
      const timer = setInterval(fetchLiveReferrals, 2500);
      return () => clearInterval(timer);
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const inviteCode = user.referralCode || user.id;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const inviteLink = inviteCode ? `${baseUrl}/?ref=${inviteCode}` : baseUrl;

  const handleCopyLink = () => {
    sound.playClick();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCopyCode = () => {
    sound.playClick();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleOpenReferralRegister = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    sound.playClick();
    try {
      localStorage.setItem('watchpay_pending_ref', inviteCode);
      if (typeof window !== 'undefined') {
        const nextUrl = `${window.location.pathname}?ref=${encodeURIComponent(inviteCode)}`;
        window.history.pushState({ ref: inviteCode }, '', nextUrl);
      }
    } catch {}
    if (onOpenReferralLink) {
      onOpenReferralLink(inviteCode);
    }
  };

  const shareText = `Hey! Join WATCHPAY to claim live payout orders with 5.9% cashback. Use my invite code: ${inviteCode} or click to register: ${inviteLink}`;

  const totalEarned = referrals
    .filter((r) => r.status === 'APPROVED')
    .reduce((acc, curr) => acc + curr.rewardAmount, 0);

  const pendingApprovalCount = referrals.filter((r) => r.status === 'PENDING_APPROVAL').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#090e18] border border-slate-800 p-5 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="mb-3 pr-8">
          <div className="flex items-center gap-2">
            <span className="text-xl">🤝</span>
            <h2 className="text-xl font-black text-white">Invite Friends & Earn ₹200</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            आमंत्रण विवरण (Referral & Invite Program)
          </p>
        </div>

        <div className="overflow-y-auto pr-1 space-y-3.5 flex-1">
          {/* Main Hero Card: ₹200 Per Friend */}
          <div className="relative rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-5 text-white shadow-xl overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/20 rounded-full blur-2xl pointer-events-none"></div>

            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Guaranteed Referral Reward
              </span>

              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-4xl font-black">₹200</span>
                <span className="text-sm font-semibold text-emerald-100">/ per friend</span>
              </div>

              <p className="text-xs text-emerald-50 leading-relaxed font-medium">
                1 दोस्त को इनवाइट करने पर ₹200 मिलेंगे जब वो 5 ऑर्डर पूरा करेगा! (एडमिन अनुमोदन के बाद तुरंत वॉलेट में क्रेडिट)
              </p>

              <div className="pt-2 border-t border-emerald-500/40 flex items-center justify-between text-xs">
                <span>Total Invite Earnings:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  ₹{totalEarned.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Copy Invite Code & Link Card */}
          <div className="rounded-2xl bg-[#0c121e] border border-slate-800 p-4 space-y-3">
            {/* Invite Code */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Your Unique Invite Code (आपका आमंत्रण कोड)
              </label>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#060a12] border border-slate-800 font-mono">
                <span className="text-base font-extrabold text-[#00E676]">{inviteCode}</span>
                <button
                  onClick={handleCopyCode}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  {copiedCode ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            {/* Website Referral Link */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Website Referral Link (वेबसाइट का रेफरल लिंक - क्लिक करके रजिस्टर करें)
              </label>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#060a12] border border-emerald-500/30 text-xs gap-2">
                <a
                  href={`/?ref=${encodeURIComponent(inviteCode)}`}
                  onClick={handleOpenReferralRegister}
                  title="Click referral link to register a friend"
                  className="text-emerald-400 hover:text-emerald-300 underline break-all font-mono text-[11px] text-left flex-1 cursor-pointer"
                >
                  {inviteLink}
                </a>
                <button
                  onClick={handleCopyLink}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1 transition-colors shrink-0"
                >
                  {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenReferralRegister}
                className="w-full mt-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <span>🔗</span>
                <span>लिंक पर क्लिक करके रजिस्टर करें (Click Link to Register)</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Social Share Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>💬</span>
                <span>Share WhatsApp</span>
              </a>

              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="py-2.5 px-3 rounded-xl bg-[#0088cc] hover:bg-[#0077b5] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Send size={14} />
                <span>Share Telegram</span>
              </a>
            </div>
          </div>

          {/* Invited Friends List (आमंत्रण विवरण) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Users size={14} className="text-emerald-400" />
                <span>आमंत्रण विवरण ({referrals.length} Friends Joined)</span>
              </h3>
              {pendingApprovalCount > 0 && (
                <span className="text-[10px] text-amber-400 font-mono font-bold">
                  {pendingApprovalCount} pending admin review
                </span>
              )}
            </div>

            {referrals.length === 0 ? (
              <div className="rounded-2xl bg-[#0c121e] border border-slate-800 p-6 text-center space-y-1">
                <Users size={28} className="mx-auto text-slate-600 mb-1" />
                <p className="text-xs text-slate-300 font-bold">No friends invited yet</p>
                <p className="text-[11px] text-slate-500">
                  Share your link with friends. When they complete 5 orders, you will earn ₹200!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {referrals.map((ref) => {
                  const isApproved = ref.status === 'APPROVED';
                  const isPending = ref.status === 'PENDING_APPROVAL';

                  return (
                    <div
                      key={ref.id}
                      className="p-3.5 rounded-2xl bg-[#0c121e] border border-slate-800 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-xs font-bold text-white font-mono">
                            ••••••{ref.refereeMobile.slice(-4)} ({ref.refereeUsername})
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">{ref.createdAt}</div>
                        </div>

                        {/* Status Tag */}
                        <div>
                          {isApproved ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                              ₹200 Credited ✅
                            </span>
                          ) : isPending ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                              5 Orders Done (Pending Admin) ⏳
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono">
                              {ref.ordersCompleted}/5 Orders
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Progress Bar towards 5 orders */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                          <span>Order Target Progress:</span>
                          <span className={ref.ordersCompleted >= 5 ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                            {ref.ordersCompleted} / 5 Orders
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              ref.ordersCompleted >= 5 ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${Math.min(100, (ref.ordersCompleted / 5) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
