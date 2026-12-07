/**
 * WATCHPAY - Authentic reproduction of watchpayout.com
 */
import React, { useState, useEffect } from 'react';
import { User, Order, AppNotification } from './types';
import { storage } from './services/storage';

// Components
import { Navbar } from './components/Navbar';
import { BottomNav, NavTab } from './components/BottomNav';
import { LiveOrders } from './components/LiveOrders';
import { MyOrdersScreen } from './components/MyOrdersScreen';
import { ProfileTab } from './components/ProfileTab';
import { PayOrderModal } from './components/PayOrderModal';
import { WithdrawModal } from './components/WithdrawModal';
import { NotificationsModal } from './components/NotificationsModal';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { InviteModal } from './components/InviteModal';
import { HelpFloatingButton } from './components/HelpFloatingButton';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeRefCode, setActiveRefCode] = useState<string>('');
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawInitialTab, setWithdrawInitialTab] = useState<'FORM' | 'HISTORY'>('FORM');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedOrderForPay, setSelectedOrderForPay] = useState<Order | null>(null);

  // Initialize: Website opens only after registration/login!
  useEffect(() => {
    // 0. Detect any mobile/phone or referral in the clicked link!
    let detectedMobile = '';
    let rawRefParam: string | null = null;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const rawMobileParam =
        searchParams.get('phone') ||
        searchParams.get('mobile') ||
        searchParams.get('m') ||
        searchParams.get('num') ||
        searchParams.get('tel') ||
        searchParams.get('p') ||
        searchParams.get('contact') ||
        searchParams.get('u');

      rawRefParam = searchParams.get('ref');
      if (rawRefParam && rawRefParam.trim()) {
        const cleanRef = rawRefParam.trim();
        localStorage.setItem('watchpay_pending_ref', cleanRef);
        setActiveRefCode(cleanRef);
      }

      if (!rawRefParam) {
        detectedMobile = (rawMobileParam || localStorage.getItem('watchpay_saved_mobile') || '')
          .replace(/\D/g, '')
          .slice(-10);

        if (detectedMobile && detectedMobile.length === 10) {
          localStorage.setItem('watchpay_saved_mobile', detectedMobile);
        }
      }
    } catch {}

    // IMMEDIATELY track link click so Admin sees the phone number in real time!
    storage.trackVisitorAsync({
      mobile: detectedMobile || undefined,
      url: window.location.href,
      ref: rawRefParam || undefined,
      status: 'LINK_CLICKED',
    });

    // Initial sync with central server
    storage.syncWithServer().then(() => {
      const u = storage.getCurrentUser();
      if (rawRefParam && rawRefParam.trim()) {
        if (u) {
          setCurrentUser(u);
          setNotifications(storage.getNotifications(u.id));
        }
        setIsAuthOpen(true);
      } else if (u) {
        setCurrentUser(u);
        setNotifications(storage.getNotifications(u.id));
      } else {
        setIsAuthOpen(true);
      }
    });

    const user = storage.getCurrentUser();
    if (rawRefParam && rawRefParam.trim()) {
      // Referral link visited -> open registration modal immediately!
      if (user) {
        setCurrentUser(user);
        setNotifications(storage.getNotifications(user.id));
      }
      setIsAuthOpen(true);
    } else if (!user) {
      // Mandatory registration before using website
      setIsAuthOpen(true);
    } else {
      setCurrentUser(user);
      setNotifications(storage.getNotifications(user.id));
    }

    // Auto-sync polling every 3 seconds to keep all devices and data synchronized
    const syncTimer = setInterval(() => {
      storage.syncWithServer().then(() => {
        const u = storage.getCurrentUser();
        if (u) {
          setCurrentUser(u);
          setNotifications(storage.getNotifications(u.id));
        }
      });
    }, 3000);

    // Secret Admin Access (Ctrl+Shift+A or #admin / ?admin)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminOpen(true);
      }
    };
    const checkHash = () => {
      if (window.location.hash === '#admin' || window.location.search.includes('admin')) {
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', checkHash);
    checkHash();

    // Listen for instant balance updates and admin modifications
    const handleDataUpdated = () => {
      const u = storage.getCurrentUser();
      if (u) {
        setCurrentUser(u);
        setNotifications(storage.getNotifications(u.id));
      }
    };
    window.addEventListener('watchpay_balance_updated', handleDataUpdated);
    window.addEventListener('watchpay_data_updated', handleDataUpdated);

    return () => {
      clearInterval(syncTimer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('watchpay_balance_updated', handleDataUpdated);
      window.removeEventListener('watchpay_data_updated', handleDataUpdated);
    };
  }, []);

  const refreshUserData = () => {
    const user = storage.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      setNotifications(storage.getNotifications(user.id));
    }
  };

  const [myOrdersInitialTab, setMyOrdersInitialTab] = useState<'SUCCESS' | 'PENDING' | 'FAILED'>('PENDING');

  const handleOpenWithdraw = (initialTab: 'FORM' | 'HISTORY' = 'FORM') => {
    setWithdrawInitialTab(initialTab);
    setIsWithdrawOpen(true);
  };

  const handleGoToMyOrders = (tab: 'SUCCESS' | 'PENDING' | 'FAILED' = 'PENDING') => {
    setMyOrdersInitialTab(tab);
    setCurrentTab('orders');
    setSelectedOrderForPay(null);
  };

  const handlePayOrder = (order: Order) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    // Automatically claim this order and immediately add it to PENDING status!
    const claimedOrder = storage.claimOrderAsPending(order, currentUser);
    setSelectedOrderForPay(claimedOrder);
  };

  const handleLogout = () => {
    storage.setCurrentUser(null);
    setCurrentUser(null);
    setIsAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#070a0f] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      {/* 1. Header Bar matching video */}
      <Navbar
        user={currentUser}
        notifications={notifications}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenProfile={() => setCurrentTab('profile')}
        onLogoClick={() => setCurrentTab('home')}
      />

      {/* 2. Main Content Area matching the 3 video screens */}
      <main className="flex-1 w-full max-w-md mx-auto">
        {/* Tab 1: Orders (Video 00:00 & 00:23) */}
        {currentTab === 'orders' && (
          <MyOrdersScreen user={currentUser} initialTab={myOrdersInitialTab} />
        )}

        {/* Tab 2: Home (Video 00:03 - 00:21) */}
        {currentTab === 'home' && (
          <LiveOrders
            user={currentUser}
            onPayOrder={handlePayOrder}
          />
        )}

        {/* Tab 3: Profile (Video 00:26 - 00:32) */}
        {currentTab === 'profile' && (
          <ProfileTab
            user={currentUser}
            onOpenWithdraw={() => handleOpenWithdraw('FORM')}
            onOpenWithdrawHistory={() => handleOpenWithdraw('HISTORY')}
            onOpenInvite={() => setIsInviteOpen(true)}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* 3. Floating Telegram Help Robot Button */}
      <HelpFloatingButton />

      {/* 4. 3-Tab Bottom Navigation matching video */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'orders') setMyOrdersInitialTab('PENDING');
          setCurrentTab(tab);
        }}
      />

      {/* 5. Modals & Flow Handlers */}
      {selectedOrderForPay && (
        <PayOrderModal
          order={selectedOrderForPay}
          user={currentUser}
          onClose={() => setSelectedOrderForPay(null)}
          onGoToOrders={handleGoToMyOrders}
          onSuccess={(updatedUser) => {
            setCurrentUser(updatedUser);
            refreshUserData();
          }}
        />
      )}

      {isWithdrawOpen && (
        <WithdrawModal
          isOpen={isWithdrawOpen}
          user={currentUser}
          onClose={() => setIsWithdrawOpen(false)}
          onWithdrawalSubmitted={() => {
            refreshUserData();
          }}
          initialTab={withdrawInitialTab}
        />
      )}

      {isInviteOpen && (
        <InviteModal
          isOpen={isInviteOpen}
          user={currentUser}
          onClose={() => setIsInviteOpen(false)}
          onOpenReferralLink={(code) => {
            setIsInviteOpen(false);
            setActiveRefCode(code);
            setIsAuthOpen(true);
          }}
        />
      )}

      {isNotificationsOpen && (
        <NotificationsModal
          isOpen={isNotificationsOpen}
          user={currentUser}
          onClose={() => setIsNotificationsOpen(false)}
          onRefresh={refreshUserData}
        />
      )}

      {isAdminOpen && (
        <AdminPanel
          isOpen={isAdminOpen}
          onClose={() => {
            setIsAdminOpen(false);
            if (window.location.hash === '#admin') {
              try {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              } catch {}
            }
          }}
          onDataChanged={refreshUserData}
        />
      )}

      {/* Mandatory Registration / Login Modal */}
      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          initialMode={activeRefCode ? 'register' : undefined}
          initialReferralCode={activeRefCode}
          onClose={() => {
            if (currentUser) {
              setIsAuthOpen(false);
              setActiveRefCode('');
              try {
                localStorage.removeItem('watchpay_pending_ref');
              } catch {}
            }
          }}
          mandatory={!currentUser}
          onSuccess={(user) => {
            setCurrentUser(user);
            setActiveRefCode('');
            refreshUserData();
            setIsAuthOpen(false);
          }}
        />
      )}
    </div>
  );
}
