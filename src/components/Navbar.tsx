import React from 'react';
import { Moon, Bell } from 'lucide-react';
import { User, AppNotification } from '../types';
import { sound } from '../services/sound';

interface NavbarProps {
  user: User | null;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onLogoClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  notifications,
  onOpenNotifications,
  onOpenProfile,
  onLogoClick,
}) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#070a0f] border-b border-slate-800/80 px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand with Green Dot matching exact video */}
        <div
          onClick={() => {
            sound.playClick();
            if (onLogoClick) onLogoClick();
          }}
          className="flex items-center gap-2.5 cursor-pointer select-none active:opacity-90"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span>
          <span className="text-xl font-extrabold text-white tracking-wider font-sans">
            WATCHPAY
          </span>
        </div>

        {/* Right Action Cluster: Balance Pill, Moon, Bell */}
        <div className="flex items-center gap-2">
          {/* Balance Pill - clicking opens Profile as requested */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#00b060] hover:bg-[#009b54] text-white font-extrabold text-sm shadow-md active:scale-95 transition-all cursor-pointer"
            title="View Profile"
          >
            <span className="font-mono text-sm">₹{(user?.balance ?? 0).toFixed(2)}</span>
          </button>

          {/* Dark Mode Moon Indicator */}
          <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-300">
            <Moon size={16} className="fill-amber-300 text-amber-300" />
          </div>

          {/* Notification Bell */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenNotifications();
            }}
            className="relative w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            title="Notifications"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-3.5 min-w-[14px] px-0.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
