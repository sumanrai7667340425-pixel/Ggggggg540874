import React from 'react';
import { Home, ClipboardList, User as UserIcon } from 'lucide-react';
import { sound } from '../services/sound';

export type NavTab = 'orders' | 'home' | 'profile';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingOrdersCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab, pendingOrdersCount = 0 }) => {
  const handleTabClick = (tab: NavTab) => {
    sound.playClick();
    onSelectTab(tab);
  };

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#090d14]/95 backdrop-blur-lg border-t border-slate-800/80 px-4 py-2 pb-safe"
    >
      <div className="max-w-md mx-auto grid grid-cols-3 items-center h-14">
        {/* Tab 1: Orders (Clipboard with orange badge) */}
        <button
          onClick={() => handleTabClick('orders')}
          className="flex flex-col items-center justify-center h-full transition-colors relative group"
        >
          <div className="relative">
            <ClipboardList
              size={22}
              className={`transition-colors ${
                currentTab === 'orders' ? 'text-emerald-400 stroke-[2.4]' : 'text-slate-400 group-hover:text-slate-200'
              }`}
            />
            {pendingOrdersCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-3.5 rounded-full bg-amber-500 text-[9px] font-bold text-black flex items-center justify-center">
                {pendingOrdersCount}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-medium mt-1 transition-colors ${
              currentTab === 'orders' ? 'text-emerald-400 font-semibold' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          >
            Orders
          </span>
        </button>

        {/* Tab 2: Home (Center House icon) */}
        <button
          onClick={() => handleTabClick('home')}
          className="flex flex-col items-center justify-center h-full transition-colors relative group"
        >
          <Home
            size={22}
            className={`transition-colors ${
              currentTab === 'home' ? 'text-emerald-400 stroke-[2.4]' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          />
          <span
            className={`text-[11px] font-medium mt-1 transition-colors ${
              currentTab === 'home' ? 'text-emerald-400 font-semibold' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          >
            Home
          </span>
        </button>

        {/* Tab 3: Profile (Person avatar icon) */}
        <button
          onClick={() => handleTabClick('profile')}
          className="flex flex-col items-center justify-center h-full transition-colors relative group"
        >
          <UserIcon
            size={22}
            className={`transition-colors ${
              currentTab === 'profile' ? 'text-emerald-400 stroke-[2.4]' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          />
          <span
            className={`text-[11px] font-medium mt-1 transition-colors ${
              currentTab === 'profile' ? 'text-emerald-400 font-semibold' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          >
            Profile
          </span>
        </button>
      </div>
    </nav>
  );
};
