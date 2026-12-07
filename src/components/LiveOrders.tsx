import React, { useState, useEffect } from 'react';
import {
  Zap,
  Gift,
  Ban,
  User as UserIcon,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Headphones,
  CheckCircle,
} from 'lucide-react';
import { Order, OrderPlatform, User } from '../types';
import {
  storage,
  USER_REQUESTED_ORDERS,
  TELEGRAM_SUPPORT_URL,
  calculateGuaranteedBonus,
  getBonusPercentage,
} from '../services/storage';
import { sound } from '../services/sound';

interface LiveOrdersProps {
  user: User | null;
  onPayOrder: (order: Order) => void;
}

// Live withdrawal carousel ticker data
const LIVE_WITHDRAWALS = [
  { name: 'Ramesh Pillai', amount: 35957.0 },
  { name: 'Amit Iyer', amount: 73357.0 },
  { name: 'Abhishek Shetty', amount: 10878.0 },
  { name: 'Rohit Sengupta', amount: 25177.0 },
  { name: 'Chinmay Bose', amount: 14177.0 },
  { name: 'Umang Banerjee', amount: 14895.0 },
  { name: 'Aditi Pillai', amount: 16192.0 },
  { name: 'Rishabh Dutta', amount: 59491.0 },
];

export const LiveOrders: React.FC<LiveOrdersProps> = ({ onPayOrder }) => {
  const MIN_DISPLAY_ORDERS = 7;

  // Build initial queue of orders with ₹119 at top and all requested orders
  const buildOrderPool = (): Order[] => {
    const stored = storage.getOrders().filter((o) => o.status === 'AVAILABLE');
    const baseList =
      stored.length >= MIN_DISPLAY_ORDERS
        ? stored
        : USER_REQUESTED_ORDERS.map((item, idx) => ({
            id: `ord_${idx + 1000}`,
            orderNumber: `${100000 + idx * 37}`,
            amount: item.amount,
            bonus: calculateGuaranteedBonus(item.amount),
            cashbackPercent: getBonusPercentage(item.amount),
            platform: item.platform,
            status: 'AVAILABLE' as const,
            createdAt: new Date().toISOString(),
          }));

    // Ensure ₹119 order is always present
    const has119 = baseList.some((o) => o.amount === 119);
    if (!has119) {
      baseList.unshift({
        id: 'ord_119_pinned',
        orderNumber: '119001',
        amount: 119,
        bonus: calculateGuaranteedBonus(119),
        cashbackPercent: getBonusPercentage(119),
        platform: '1WIN',
        status: 'AVAILABLE',
        createdAt: new Date().toISOString(),
      });
    }

    return baseList.sort((a, b) => {
      if (a.amount === 119) return -1;
      if (b.amount === 119) return 1;
      return 0;
    });
  };

  // Visible active stream on screen (always >= 8 so even when 1 fades out, >= 7 remain visible)
  const [activeFeed, setActiveFeed] = useState<Order[]>(() => {
    const pool = buildOrderPool();
    return pool.slice(0, 9);
  });

  // Track which order IDs are currently in "SOLD OUT" red state vs "COLLAPSING" fade-out state
  const [soldOutIds, setSoldOutIds] = useState<Record<string, boolean>>({});
  const [collapsingIds, setCollapsingIds] = useState<Record<string, boolean>>({});
  const [currentTickerIndex, setCurrentTickerIndex] = useState(0);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [poolCursor, setPoolCursor] = useState(9);

  // Live Withdrawn Ticker Rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTickerIndex((prev) => (prev + 1) % LIVE_WITHDRAWALS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  // Video-authentic SOLD OUT -> Fade/Collapse -> New Order Queue cycle
  useEffect(() => {
    const cycleInterval = setInterval(() => {
      setActiveFeed((currentList) => {
        // Pick 1 or 2 non-119 available orders in the visible window to mark SOLD OUT
        const candidates = currentList.filter(
          (o, idx) =>
            o.amount !== 119 &&
            idx < 7 &&
            !soldOutIds[o.id] &&
            !collapsingIds[o.id]
        );

        if (candidates.length === 0) return currentList;

        // Randomly pick 1 or 2 orders (matching video where 1 or 2 cards turn SOLD OUT)
        const countToSellOut = Math.random() < 0.38 && candidates.length >= 2 ? 2 : 1;
        const shuffled = [...candidates].sort(() => Math.random() - 0.5);
        const chosen = shuffled.slice(0, countToSellOut);
        const chosenIds = chosen.map((c) => c.id);

        // Step 1: Immediately turn chosen cards into red "SOLD OUT" state
        setSoldOutIds((prev) => {
          const next = { ...prev };
          chosenIds.forEach((id) => {
            next[id] = true;
          });
          return next;
        });

        // Step 2: After 1150ms of showing red "SOLD OUT" card, smoothly fade & collapse it
        setTimeout(() => {
          setCollapsingIds((prev) => {
            const next = { ...prev };
            chosenIds.forEach((id) => {
              next[id] = true;
            });
            return next;
          });

          // Step 3: After 420ms collapse animation, remove sold-out card and append fresh orders at bottom
          setTimeout(() => {
            const fullPool = buildOrderPool().filter((o) => o.amount !== 119);
            setActiveFeed((latestFeed) => {
              const remaining = latestFeed.filter((o) => !chosenIds.includes(o.id));
              const needed = Math.max(2, 9 - remaining.length);
              const replacements: Order[] = [];

              for (let i = 0; i < needed; i++) {
                const template = fullPool[(poolCursor + i) % fullPool.length] || {
                  amount: 1437,
                  platform: 'MELBET' as OrderPlatform,
                };
                replacements.push({
                  id: `ord_live_${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${i}`,
                  orderNumber: `${Math.floor(100000 + Math.random() * 900000)}`,
                  amount: template.amount,
                  bonus: calculateGuaranteedBonus(template.amount),
                  cashbackPercent: getBonusPercentage(template.amount),
                  platform: template.platform,
                  status: 'AVAILABLE',
                  createdAt: new Date().toISOString(),
                });
              }

              // Always keep ₹119 order at top and at least 8-9 active orders in feed
              const nextFeed = [...remaining, ...replacements].sort((a, b) => {
                if (a.amount === 119) return -1;
                if (b.amount === 119) return 1;
                return 0;
              });
              return nextFeed;
            });

            setPoolCursor((c) => c + chosenIds.length);
            setSoldOutIds((prev) => {
              const next = { ...prev };
              chosenIds.forEach((id) => delete next[id]);
              return next;
            });
            setCollapsingIds((prev) => {
              const next = { ...prev };
              chosenIds.forEach((id) => delete next[id]);
              return next;
            });
          }, 420);
        }, 1150);

        return currentList;
      });
    }, 3200);

    return () => clearInterval(cycleInterval);
  }, [poolCursor, soldOutIds, collapsingIds]);

  const fullPoolForExpand = buildOrderPool();
  const visibleOrders = showAllOrders
    ? [
        ...activeFeed,
        ...fullPoolForExpand.filter(
          (p) => !activeFeed.some((a) => a.amount === p.amount && a.platform === p.platform)
        ),
      ]
    : activeFeed.slice(0, Math.max(MIN_DISPLAY_ORDERS, 8));

  // Render Platform badge matching video screenshot style
  const renderPlatformBadge = (platform: OrderPlatform) => {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#0b192c] text-[#38bdf8] border border-[#1e3a5f] font-extrabold text-[10px] tracking-wider uppercase font-mono">
        {platform}
      </span>
    );
  };

  const currentTicker = LIVE_WITHDRAWALS[currentTickerIndex];

  return (
    <div className="w-full max-w-md mx-auto px-4 py-3 space-y-3 pb-24">
      {/* 1. Live Withdrawal Marquee Ticker */}
      <div className="relative rounded-2xl bg-[#0b121e] border border-slate-800/80 px-3.5 py-2.5 flex items-center justify-between shadow-md overflow-hidden">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <UserIcon size={14} />
          </div>
          <span className="text-xs font-bold text-slate-200 truncate font-sans">
            {currentTicker.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono">
          <span className="text-xs font-extrabold text-[#00E676]">
            ₹{currentTicker.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-xs text-slate-400 font-sans">withdrawn</span>
        </div>
      </div>

      {/* 2. Top Sub-Header matching video ("Betway, Dafabet, BC.Game, Mostbet") */}
      <div className="rounded-2xl bg-[#0d1421] border border-slate-800/90 px-4 py-2.5 flex items-center justify-between">
        <p className="text-xs text-slate-400 truncate">
          Betway, Dafabet, BC.Game, Mostbet, 1Win, Stake, Parimatch
        </p>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-emerald-400 font-mono font-bold shrink-0 ml-2">
          {visibleOrders.length} Live
        </span>
      </div>

      {/* 3. ORDERS LIST - Video-Authentic SOLD OUT & Smooth Collapse */}
      <div className="space-y-3">
        {visibleOrders.map((order) => {
          const isSoldOut = Boolean(soldOutIds[order.id] || order.status === 'SOLD_OUT');
          const isCollapsing = Boolean(collapsingIds[order.id]);

          return (
            <div
              key={order.id}
              className={`rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-all duration-400 ease-in-out shadow-md ${
                isCollapsing
                  ? 'opacity-0 -translate-x-5 scale-95 max-h-0 py-0 my-0 border-transparent overflow-hidden pointer-events-none'
                  : isSoldOut
                  ? 'bg-gradient-to-r from-[#210b11] via-[#1b0a0f] to-[#230b11] border-red-500/50 shadow-red-950/30'
                  : 'bg-[#0d131e] border-slate-800/90 hover:border-slate-700'
              }`}
            >
              {/* Left Side: Amount, Pill Bonus, Platform */}
              <div className="space-y-1.5 min-w-0">
                <div className="text-2xl font-black text-white font-mono tracking-tight leading-none">
                  ₹{order.amount.toLocaleString('en-IN')}
                </div>

                {/* Bonus Pill Badge matching video */}
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#06291e] border border-[#00E676]/25 text-xs font-extrabold text-[#00E676]">
                    <span className="text-xs">🎁</span>
                    <span>+₹{order.bonus.toLocaleString('en-IN')} bonus</span>
                  </span>
                </div>

                {/* Platform source */}
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-xs text-slate-400">
                    Payout Requests From
                  </span>
                  {renderPlatformBadge(order.platform)}
                </div>
              </div>

              {/* Right Side: Action Button (PAY ORDER vs SOLD OUT) */}
              <div className="shrink-0">
                {!isSoldOut ? (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onPayOrder(order);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00b359] to-[#00994d] hover:from-[#00c462] hover:to-[#00ab56] text-white font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-lg shadow-emerald-600/25 active:scale-95 transition-all"
                  >
                    <span>💳</span>
                    <span>PAY ORDER</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="px-3.5 py-2.5 rounded-xl bg-[#2a0f15] border border-red-500/60 text-[#f87171] font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5 cursor-not-allowed shadow-sm"
                  >
                    <Ban size={14} className="text-[#ef4444]" />
                    <span>SOLD OUT</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Expand / Collapse Button to see all 31 orders */}
        <button
          onClick={() => {
            sound.playClick();
            setShowAllOrders(!showAllOrders);
          }}
          className="w-full py-2.5 rounded-2xl bg-[#080d15] hover:bg-[#0e1624] border border-slate-800 text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors shadow-sm"
        >
          <span>
            {showAllOrders
              ? 'Show Live Stream (न्यूनतम 7 ऑर्डर दिखाएं)'
              : `View All ${fullPoolForExpand.length} Live Orders (सभी ऑर्डर देखें)`}
          </span>
          {showAllOrders ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {/* Trust / Instant Payout Card below list */}
        <div className="rounded-2xl bg-[#080d15] border border-slate-800/80 p-3.5 flex items-center justify-between text-xs text-slate-300 mt-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Guaranteed Bonus Up to 8% Credited</div>
              <div className="text-[11px] text-slate-400">Order approve hone par guaranteed bonus turant add hoga</div>
            </div>
          </div>
          <a
            href={TELEGRAM_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound.playClick()}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 transition-colors"
            title="Help Support"
          >
            <Headphones size={15} />
          </a>
        </div>
      </div>
    </div>
  );
};
