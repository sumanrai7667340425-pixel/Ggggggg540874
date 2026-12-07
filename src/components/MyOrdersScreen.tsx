import React, { useState } from 'react';
import {
  Check,
  Clock,
  X,
  Gift,
  Copy,
  CheckCheck,
  Calendar,
  Camera,
  Upload,
  ArrowRight,
  ShieldCheck,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { Order, User, OrderPlatform } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface MyOrdersScreenProps {
  user: User | null;
  initialTab?: 'SUCCESS' | 'PENDING' | 'FAILED';
}

export const MyOrdersScreen: React.FC<MyOrdersScreenProps> = ({ user, initialTab = 'SUCCESS' }) => {
  const [activeTab, setActiveTab] = useState<'SUCCESS' | 'PENDING' | 'FAILED'>(initialTab);
  const [copiedTaskId, setCopiedTaskId] = useState<string | null>(null);

  // Orders from storage with live server syncing
  const [allOrders, setAllOrders] = useState<Order[]>(() => storage.getOrders());

  // Screenshot Submission Modal State
  const [selectedPendingOrder, setSelectedPendingOrder] = useState<Order | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmittingScreenshot, setIsSubmittingScreenshot] = useState(false);
  const [submitSuccessMessage, setSubmitSuccessMessage] = useState('');
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  // Update active tab if initialTab changes
  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  React.useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setAllOrders(data);
        }
      } catch {}
    };
    fetchOrders();
    const timer = setInterval(fetchOrders, 2500);

    // Instant local sync when order is claimed
    const handleDataUpdated = () => {
      setAllOrders(storage.getOrders());
    };
    window.addEventListener('watchpay_data_updated', handleDataUpdated);

    return () => {
      clearInterval(timer);
      window.removeEventListener('watchpay_data_updated', handleDataUpdated);
    };
  }, []);

  const cleanUserMobile = (user?.mobile || '').replace(/\D/g, '').slice(-10);
  const isMatchUser = (o: Order) => {
    if (!user) return false;
    const cleanPhone = (o.claimedByPhone || '').replace(/\D/g, '').slice(-10);
    return (
      (cleanUserMobile && cleanPhone === cleanUserMobile) ||
      (o.claimedBy && o.claimedBy.toLowerCase() === (user.username || '').toLowerCase()) ||
      (o.claimedByPhone === user.mobile) ||
      (o.userId && String(o.userId) === String(user.id))
    );
  };

  // Completed / Approved orders strictly for this user
  const successOrders = allOrders.filter((o) => o.status === 'COMPLETED' && isMatchUser(o));

  // In-process / Pending orders strictly for this user
  const pendingOrders = allOrders.filter((o) => o.status === 'PROCESSING' && isMatchUser(o));

  // Rejected / Failed orders strictly for this user
  const failedOrders = allOrders.filter((o) => o.status === 'REJECTED' && isMatchUser(o));

  const handleCopyTask = (taskId: string) => {
    sound.playClick();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(taskId);
      setCopiedTaskId(taskId);
      setTimeout(() => setCopiedTaskId(null), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setSubmitErrorMessage('कृपया 10MB से छोटी इमेज चुनें');
      return;
    }

    setSubmitErrorMessage('');
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setScreenshotPreview(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitScreenshot = async () => {
    if (!selectedPendingOrder) return;
    if (!screenshotPreview) {
      setSubmitErrorMessage('कृपया पहले स्क्रीनशॉट इमेज चुनें');
      return;
    }

    setIsSubmittingScreenshot(true);
    setSubmitErrorMessage('');

    try {
      sound.playClick();
      const res = storage.submitOrderScreenshot(
        selectedPendingOrder.id,
        screenshotPreview
      );

      // Also call server API directly for guaranteed persistence
      await fetch(`/api/orders/${selectedPendingOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenshotUrl: screenshotPreview,
        }),
      }).catch(() => {});

      // Update state in allOrders list
      setAllOrders((prev) =>
        prev.map((o) =>
          o.id === selectedPendingOrder.id
            ? {
                ...o,
                screenshotUrl: screenshotPreview,
              }
            : o
        )
      );

      if (res.order) {
        setSelectedPendingOrder(res.order);
      }

      sound.playSuccess();
      setSubmitSuccessMessage(
        'स्क्रीनशॉट सफलतापूर्वक सबमिट हो गया! इसका विवरण एडमिन पैनल में भेज दिया गया है। एडमिन सत्यापन के बाद राशि वॉलेट में जुड़ेगी।'
      );
      setTimeout(() => {
        setSubmitSuccessMessage('');
        setSelectedPendingOrder(null);
        setScreenshotPreview(null);
      }, 2200);
    } catch (err: any) {
      setSubmitErrorMessage('सबमिशन विफल रहा। कृपया पुनः प्रयास करें।');
    } finally {
      setIsSubmittingScreenshot(false);
    }
  };

  const renderPlatformBadge = (platform: OrderPlatform) => {
    switch (platform) {
      case '1WIN':
        return (
          <span className="px-2 py-0.5 rounded bg-[#021d3a] text-[#38bdf8] font-black text-[10px] tracking-wider font-mono">
            1WIN
          </span>
        );
      case 'STAKE':
        return (
          <span className="px-2 py-0.5 rounded bg-[#0c2214] text-[#00E701] font-black text-[10px] tracking-wider font-mono">
            STAKE
          </span>
        );
      case 'DAFABET':
        return (
          <span className="px-2 py-0.5 rounded bg-[#2d0909] text-[#ef4444] font-black text-[10px] tracking-wider font-mono">
            DAFABET
          </span>
        );
      case 'MELBET':
        return (
          <span className="px-2 py-0.5 rounded bg-[#261c04] text-[#f59e0b] font-black text-[10px] tracking-wider font-mono">
            MELBET
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-black text-[10px] tracking-wider font-mono">
            {platform}
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-3 space-y-4 pb-24">
      {/* 3 Status Filter Tabs - EXACT MATCH TO VIDEO */}
      <div className="grid grid-cols-3 gap-2">
        {/* Tab 1: Success */}
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('SUCCESS');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
            activeTab === 'SUCCESS'
              ? 'bg-[#00b060] text-white shadow-emerald-600/30'
              : 'bg-[#0b121e] text-slate-300 border border-slate-800 hover:border-slate-700'
          }`}
        >
          <Check size={14} className="stroke-[3]" />
          <span>Success</span>
        </button>

        {/* Tab 2: Pending */}
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('PENDING');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
            activeTab === 'PENDING'
              ? 'bg-amber-500 text-black shadow-amber-500/30'
              : 'bg-[#0b121e] text-slate-300 border border-slate-800 hover:border-slate-700'
          }`}
        >
          <Clock size={14} className="stroke-[2.5]" />
          <span>Pending</span>
          {pendingOrders.length > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-black ${
                activeTab === 'PENDING'
                  ? 'bg-black text-amber-400'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {pendingOrders.length}
            </span>
          )}
        </button>

        {/* Tab 3: Failed */}
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('FAILED');
          }}
          className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
            activeTab === 'FAILED'
              ? 'bg-[#ef4444] text-white shadow-red-500/30'
              : 'bg-[#0b121e] text-slate-300 border border-slate-800 hover:border-slate-700'
          }`}
        >
          <X size={14} className="stroke-[3]" />
          <span>Failed</span>
        </button>
      </div>

      {/* SECTION 1: APPROVED ORDERS */}
      {activeTab === 'SUCCESS' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            <span className="w-1.5 h-3.5 bg-emerald-400 rounded-full"></span>
            <span>APPROVED ORDERS</span>
          </div>

          {successOrders.length === 0 ? (
            /* EMPTY APPROVED STATE - EXACT MATCH TO VIDEO 00:01 */
            <div className="rounded-3xl bg-[#0b121e] border border-slate-800/80 p-8 text-center space-y-3 my-2">
              <div className="text-5xl mx-auto">📬</div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-white">No approved orders found</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Your approved orders will appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {successOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-[#0b121e] border border-slate-800 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xl font-black text-white font-mono">
                        ₹{order.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="flex items-center gap-1 text-xs font-semibold text-[#00E676] mt-0.5">
                        <Gift size={13} />
                        <span>+₹{order.bonus.toLocaleString('en-IN')} bonus</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 font-bold text-xs uppercase flex items-center gap-1">
                      <Check size={12} className="stroke-[3]" />
                      <span>APPROVED</span>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span>Payout Requests From</span>
                      {renderPlatformBadge(order.platform)}
                    </div>
                    <span className="font-mono text-[11px]">#{order.orderNumber}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: PENDING ORDERS - WITH CLICK TO SUBMIT SCREENSHOT */}
      {activeTab === 'PENDING' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="w-1.5 h-3.5 bg-amber-400 rounded-full"></span>
              <span>PENDING ORDERS ({pendingOrders.length})</span>
            </div>
            <span className="text-[11px] text-amber-400/90 font-medium">
              ऑर्डर पर क्लिक करके स्क्रीनशॉट सबमिट करें
            </span>
          </div>

          {pendingOrders.length === 0 ? (
            <div className="rounded-3xl bg-[#0b121e] border border-slate-800/80 p-8 text-center space-y-2 my-2">
              <Clock size={36} className="text-amber-400 mx-auto" />
              <h3 className="text-base font-extrabold text-white">No pending orders</h3>
              <p className="text-xs text-slate-400">All payout orders have been processed.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingOrders.map((order) => {
                const hasScreenshot = Boolean(order.screenshotUrl);
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedPendingOrder(order);
                      setScreenshotPreview(order.screenshotUrl || null);
                      setSubmitSuccessMessage('');
                      setSubmitErrorMessage('');
                    }}
                    className="rounded-3xl bg-[#0b121e] border border-slate-800 hover:border-amber-500/60 p-4 space-y-3 cursor-pointer transition-all shadow-md active:scale-[0.99] group relative overflow-hidden"
                  >
                    {/* Top Row: Amount & IN PROCESS Badge */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-2xl font-black text-white font-mono tracking-tight">
                          ₹{order.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#00E676] mt-0.5">
                          <Gift size={13} />
                          <span>+₹{order.bonus.toLocaleString('en-IN')} bonus</span>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/50 text-amber-400 font-bold text-xs uppercase flex items-center gap-1.5 shadow-sm">
                        <Clock size={12} className="stroke-[2.5]" />
                        <span>IN PROCESS</span>
                      </span>
                    </div>

                    {/* Middle Row: Platform & Order Number */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span>Payout Requests From</span>
                        {renderPlatformBadge(order.platform)}
                      </div>
                      <span className="font-mono text-[11px] text-slate-400">#{order.orderNumber}</span>
                    </div>

                    {/* Screenshot Status / Prompt Banner */}
                    <div className="pt-1">
                      {hasScreenshot ? (
                        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-blue-950/40 border border-blue-500/40 text-blue-300 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-base">📸</span>
                            <div>
                              <span className="font-bold text-white block">स्क्रीनशॉट सबमिट हो चुका है</span>
                              <span className="text-[10px] text-blue-300">एडमिन सत्यापन जारी है • क्लिक करके देखें या बदलें</span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-blue-900/60 text-blue-200 text-[11px] font-bold border border-blue-500/30 flex items-center gap-1">
                            <span>Proof</span>
                            <Eye size={12} />
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-emerald-500/15 to-amber-500/15 border border-amber-500/50 text-amber-200 text-xs shadow-sm group-hover:border-amber-400 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="text-base">📸</span>
                            <div>
                              <span className="font-bold text-white block">स्क्रीनशॉट सबमिट करें</span>
                              <span className="text-[10px] text-amber-300/90">
                                यहाँ क्लिक करके पेमेंट स्क्रीनशॉट अपलोड करें
                              </span>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-[11px] font-black uppercase flex items-center gap-1 shadow-sm transition-transform group-hover:scale-105">
                            <span>सबमिट</span>
                            <ArrowRight size={12} className="stroke-[3]" />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: REJECTED ORDERS */}
      {activeTab === 'FAILED' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            <span className="w-1.5 h-3.5 bg-red-400 rounded-full"></span>
            <span>REJECTED ORDERS ({failedOrders.length})</span>
          </div>

          {failedOrders.length === 0 ? (
            <div className="rounded-3xl bg-[#0b121e] border border-slate-800/80 p-8 text-center text-slate-400 space-y-2">
              <Clock size={32} className="mx-auto text-slate-600 mb-1" />
              <p className="text-sm font-semibold">No rejected orders</p>
              <p className="text-xs text-slate-500">You have no rejected payout orders.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {failedOrders.map((item) => {
                const taskId = item.transactionId || `WP${item.orderNumber}`;
                const dateStr = item.claimedAt ? new Date(item.claimedAt).toLocaleString('en-IN') : item.createdAt;

                return (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-[#0b121e] border border-slate-800/90 p-4 space-y-2 shadow-sm"
                  >
                    {/* Header: Amount & Red REJECTED badge */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="text-2xl font-black text-white font-mono tracking-tight">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        {/* Bonus tag in green */}
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#00E676]">
                          <Gift size={13} className="text-[#00E676]" />
                          <span>+₹{item.bonus.toLocaleString('en-IN', { minimumFractionDigits: 2 })} bonus</span>
                        </div>
                      </div>

                      {/* Red Rejected Badge */}
                      <span className="px-3 py-1 rounded-xl bg-transparent border border-red-500/60 text-red-500 font-bold text-xs uppercase flex items-center gap-1">
                        <X size={13} className="stroke-[3]" />
                        <span>REJECTED</span>
                      </span>
                    </div>

                    {/* Platform caption */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">Payout Requests From</span>
                      {renderPlatformBadge(item.platform)}
                    </div>

                    {/* Footer: Date and Task ID with Copy */}
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-1 font-mono">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar size={12} className="text-slate-500" />
                        <span>{dateStr}</span>
                      </div>

                      <div className="flex items-center gap-1 text-slate-400">
                        <span>Task ID: {taskId.slice(0, 14)}...</span>
                        <button
                          onClick={() => handleCopyTask(taskId)}
                          className="text-slate-400 hover:text-white transition-colors"
                          title="Copy Task ID"
                        >
                          {copiedTaskId === taskId ? (
                            <CheckCheck size={12} className="text-emerald-400" />
                          ) : (
                            <Copy size={12} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SCREENSHOT SUBMISSION MODAL */}
      {selectedPendingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0c121d] border border-slate-800 p-5 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-slate-100">
            {/* Close Button */}
            <button
              onClick={() => {
                sound.playClick();
                setSelectedPendingOrder(null);
                setScreenshotPreview(null);
                setSubmitSuccessMessage('');
                setSubmitErrorMessage('');
              }}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div className="mb-3 pr-8">
              <div className="flex items-center gap-2">
                <span className="text-xl">📸</span>
                <h2 className="text-lg font-black text-white">पेमेंट स्क्रीनशॉट सबमिट करें</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                ऑर्डर #{selectedPendingOrder.orderNumber} • ₹{selectedPendingOrder.amount.toLocaleString('en-IN')} का भुगतान प्रमाण
              </p>
            </div>

            <div className="overflow-y-auto pr-1 space-y-3.5 flex-1">
              {/* Order Details Summary Box */}
              <div className="rounded-2xl bg-[#070b12] border border-slate-800 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Order ID:</span>
                  <span className="font-mono font-bold text-white text-xs">
                    #{selectedPendingOrder.orderNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Platform:</span>
                  <div>{renderPlatformBadge(selectedPendingOrder.platform)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Order Amount:</span>
                  <span className="font-mono font-bold text-white text-sm">
                    ₹{selectedPendingOrder.amount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Guaranteed Bonus:</span>
                  <span className="font-mono font-bold text-[#00E676] text-xs">
                    +₹{selectedPendingOrder.bonus.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Total Return to Wallet:</span>
                  <span className="font-mono font-black text-[#00E676] text-base">
                    ₹{(selectedPendingOrder.amount + selectedPendingOrder.bonus).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Success Notification Banner */}
              {submitSuccessMessage && (
                <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-start gap-2 animate-in fade-in">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>{submitSuccessMessage}</span>
                </div>
              )}

              {/* Error Notification Banner */}
              {submitErrorMessage && (
                <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-start gap-2 animate-in fade-in">
                  <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
                  <span>{submitErrorMessage}</span>
                </div>
              )}

              {/* Upload Box / Selected Image Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  पेमेंट स्क्रीनशॉट अपलोड करें (Payment Proof)
                </label>

                {screenshotPreview ? (
                  /* IMAGE PREVIEW CARD */
                  <div className="relative rounded-2xl border-2 border-emerald-500/40 bg-[#070b12] p-3 space-y-2 text-center">
                    <div className="relative group max-h-56 overflow-hidden rounded-xl border border-slate-800 flex items-center justify-center bg-black/40">
                      <img
                        src={screenshotPreview}
                        alt="Screenshot Preview"
                        className="max-h-52 w-auto object-contain rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setLightboxImageUrl(screenshotPreview)}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold gap-1 transition-opacity"
                      >
                        <Eye size={16} />
                        <span>बड़ा करके देखें (Full Size)</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <span className="flex items-center gap-1 text-emerald-400 font-bold">
                        <Check size={14} />
                        <span>स्क्रीनशॉट चुना गया</span>
                      </span>

                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="replace-screenshot-input"
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
                        >
                          बदलें
                        </label>
                        <input
                          id="replace-screenshot-input"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />

                        <button
                          type="button"
                          onClick={() => setScreenshotPreview(null)}
                          className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold transition-colors"
                        >
                          हटाएं
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* UPLOAD DROP ZONE */
                  <div>
                    <label
                      htmlFor="new-screenshot-input"
                      className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-700 hover:border-amber-400/80 rounded-2xl bg-[#070b12] cursor-pointer transition-all hover:bg-slate-900/40 group"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform mb-2">
                        <Camera size={24} />
                      </div>
                      <span className="text-xs font-bold text-white group-hover:text-amber-300">
                        यहाँ क्लिक करके स्क्रीनशॉट चुनें
                      </span>
                      <span className="text-[11px] text-slate-400 mt-1">
                        गैलरी या कैमरा से भुगतान की रसीद अपलोड करें (PNG, JPG)
                      </span>
                    </label>
                    <input
                      id="new-screenshot-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </div>
                )}
              </div>


              {/* Info Note */}
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
                <ShieldCheck size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  जैसे ही आप स्क्रीनशॉट सबमिट करेंगे, यह तुरंत एडमिन पैनल में सत्यापन के लिए भेज दिया जाएगा।
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedPendingOrder(null);
                  setScreenshotPreview(null);
                }}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
              >
                रद्द करें
              </button>

              <button
                type="button"
                disabled={!screenshotPreview || isSubmittingScreenshot}
                onClick={handleSubmitScreenshot}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-black font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
              >
                {isSubmittingScreenshot ? (
                  <>
                    <RotateCcw size={14} className="animate-spin" />
                    <span>एडमिन पैनल में भेजा जा रहा है...</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} className="stroke-[2.5]" />
                    <span>स्क्रीनशॉट सबमिट करें (Submit to Admin)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX PREVIEW */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md"
          onClick={() => setLightboxImageUrl(null)}
        >
          <div className="relative max-w-xl w-full max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setLightboxImageUrl(null)}
              className="absolute -top-10 right-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center"
            >
              <X size={16} />
            </button>
            <img
              src={lightboxImageUrl}
              alt="Screenshot Full"
              className="max-h-[85vh] w-auto object-contain rounded-2xl border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};
