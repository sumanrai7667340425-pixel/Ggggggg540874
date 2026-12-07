import React, { useState, useEffect } from 'react';
import { X, Bell, CheckCheck, Send, Volume2, ShieldAlert } from 'lucide-react';
import { AppNotification, User } from '../types';
import { storage } from '../services/storage';
import { sound } from '../services/sound';

interface NotificationsModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onRefresh: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  user,
  onClose,
  onRefresh,
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [pushStatus, setPushStatus] = useState<'default' | 'granted' | 'denied'>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushStatus(Notification.permission);
    }
    if (user) {
      setNotifications(storage.getNotifications(user.id));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleRequestPush = async () => {
    sound.playClick();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        setPushStatus(permission);
        if (permission === 'granted') {
          sound.playSuccess();
          new Notification('WatchPay Studio Alerts Enabled 🔔', {
            body: 'You will now receive real-time updates for orders, payouts, and cashback!',
            icon: '/favicon.ico',
          });
          if (user) {
            storage.addNotification({
              userId: user.id,
              title: 'Push Notifications Enabled ✅',
              message: 'Real-time order and deposit alerts are now active.',
              type: 'SYSTEM',
            });
            setNotifications(storage.getNotifications(user.id));
            onRefresh();
          }
        }
      } catch {
        // Fallback
      }
    }
  };

  const handleSendTestPush = () => {
    sound.playNotification();
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('⚡ Live Order Alert: Stake Payout #8383', {
        body: '₹8,383 Payout processed + ₹2,096 Bonus + 5.9% Cashback credited!',
        icon: '/favicon.ico',
      });
    }
    if (user) {
      storage.addNotification({
        userId: user.id,
        title: '⚡ Test Alert: Payout Processed',
        message: 'Sample test notification verified successfully on device.',
        type: 'ORDER',
      });
      setNotifications(storage.getNotifications(user.id));
      onRefresh();
    }
  };

  const handleMarkAllRead = () => {
    if (!user) return;
    sound.playClick();
    storage.markAllNotificationsAsRead(user.id);
    setNotifications(storage.getNotifications(user.id));
    onRefresh();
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

        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Bell size={18} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Notifications</h2>
              <p className="text-xs text-slate-400">ऑर्डर और ट्रांजैक्शन के लाइव अपडेट्स</p>
            </div>
          </div>
        </div>

        {/* Push Notification Controls Card */}
        <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800 mb-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-bold text-white">Real-Time Web Push</span>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                pushStatus === 'granted'
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-950 text-amber-400 border border-amber-500/30'
              }`}
            >
              {pushStatus === 'granted' ? 'Active' : 'Not Enabled'}
            </span>
          </div>

          <div className="flex gap-2">
            {pushStatus !== 'granted' ? (
              <button
                onClick={handleRequestPush}
                className="flex-1 py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase transition-all shadow-md shadow-emerald-500/20"
              >
                Enable Push Notifications
              </button>
            ) : (
              <button
                onClick={handleSendTestPush}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
              >
                <Send size={13} />
                <span>Send Test Push Alert</span>
              </button>
            )}
            <button
              onClick={handleMarkAllRead}
              className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium text-xs flex items-center gap-1 transition-colors border border-slate-800"
              title="Mark all as read"
            >
              <CheckCheck size={14} />
              <span>Read All</span>
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="overflow-y-auto pr-1 space-y-2.5 flex-1">
          {notifications.length === 0 ? (
            <div className="text-center py-12 rounded-2xl bg-[#080d14] border border-slate-800 text-slate-400 space-y-1">
              <Bell size={32} className="mx-auto text-slate-600 mb-2" />
              <p className="text-xs">No notifications yet</p>
              <p className="text-[11px] text-slate-500">
                You will receive updates whenever you pay orders or deposit funds.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  item.isRead
                    ? 'bg-[#080d14] border-slate-800/80 text-slate-400'
                    : 'bg-[#0e1624] border-emerald-500/30 text-white shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    {!item.isRead && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                    )}
                    <span>{item.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0">
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{item.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
