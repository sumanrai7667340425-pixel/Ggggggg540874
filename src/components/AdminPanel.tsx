import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Users,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownLeft,
  Settings,
  Search,
  CheckCircle,
  XCircle,
  Edit2,
  Plus,
  Lock,
  Download,
  AlertTriangle,
  RefreshCw,
  Bell,
  Eye,
  EyeOff,
  LogOut,
  Phone,
  ExternalLink,
  MousePointerClick,
  MessageSquare,
  Copy,
} from 'lucide-react';
import {
  User,
  Order,
  DepositRequest,
  WithdrawalRequest,
  OrderPlatform,
  PlatformConfig,
  Referral,
  VisitorRecord,
} from '../types';
import { storage, ADMIN_PASSWORD, calculateGuaranteedBonus, getBonusPercentage } from '../services/storage';
import { sound } from '../services/sound';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, onDataChanged }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('watchpay_admin_auth') === 'true';
    }
    return false;
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Admin tabs
  const [activeTab, setActiveTab] = useState<'USERS' | 'VISITORS' | 'ORDERS' | 'DEPOSITS' | 'WITHDRAWALS' | 'INVITES' | 'CONFIG'>('USERS');

  // Data states
  const [users, setUsers] = useState<User[]>([]);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [config, setConfig] = useState<PlatformConfig>(storage.getConfig());

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [userPage, setUserPage] = useState(1);
  const USERS_PER_PAGE = 10;

  // Modals inside Admin
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState<string | null>(null);
  const [balanceEditUser, setBalanceEditUser] = useState<User | null>(null);
  const [balanceDeltaInput, setBalanceDeltaInput] = useState<string>('');
  const [balanceNoteInput, setBalanceNoteInput] = useState<string>('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [processingDepositId, setProcessingDepositId] = useState<string | null>(null);
  const [processingWithdrawalId, setProcessingWithdrawalId] = useState<string | null>(null);

  // Direct User Balance Editing states
  const [balanceTargetUser, setBalanceTargetUser] = useState<User | null>(null);
  const [newBalanceInput, setNewBalanceInput] = useState<string>('');
  const [balanceChangeMode, setBalanceChangeMode] = useState<'SET' | 'ADD' | 'DEDUCT'>('SET');
  const [balanceDeltaAmount, setBalanceDeltaAmount] = useState<string>('');
  const [balanceEditReason, setBalanceEditReason] = useState<string>('एडमिन द्वारा बैलेंस अपडेट');
  const [balanceSuccessToast, setBalanceSuccessToast] = useState<string>('');
  const [isSavingBalance, setIsSavingBalance] = useState<boolean>(false);

  // User editing states
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editBalance, setEditBalance] = useState('');
  const [editTotalDeposit, setEditTotalDeposit] = useState('');
  const [editTotalWithdrawal, setEditTotalWithdrawal] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'suspended'>('active');
  const [editReferralCode, setEditReferralCode] = useState('');

  // Form states for new order
  const [newOrderAmount, setNewOrderAmount] = useState<number>(3500);
  const [newOrderBonus, setNewOrderBonus] = useState<number>(calculateGuaranteedBonus(3500));
  const [newOrderPlatform, setNewOrderPlatform] = useState<OrderPlatform>('STAKE');

  const loadAllData = async () => {
    try {
      const res = await fetch('/api/admin/data');
      if (res.ok) {
        const data = await res.json();
        if (data.users && Array.isArray(data.users)) {
          const localUsers = storage.getAllUsers();
          const userMap = new Map<string, User>();
          localUsers.forEach((u) => {
            const key = (u.mobile || '').replace(/\D/g, '').slice(-10) || String(u.id);
            userMap.set(key, u);
          });
          data.users.forEach((u: User) => {
            const key = (u.mobile || '').replace(/\D/g, '').slice(-10) || String(u.id);
            userMap.set(key, u);
          });
          setUsers(Array.from(userMap.values()));
        }
        if (data.deposits && Array.isArray(data.deposits)) {
          const localDeps = storage.getDeposits();
          const depMap = new Map<string, DepositRequest>();
          data.deposits.forEach((d: DepositRequest) => depMap.set(d.id, d));
          localDeps.forEach((d) => {
            if (!depMap.has(d.id)) depMap.set(d.id, d);
          });
          setDeposits(Array.from(depMap.values()));
        }
        if (data.withdrawals && Array.isArray(data.withdrawals)) {
          const localWds = storage.getWithdrawals();
          const wdMap = new Map<string, WithdrawalRequest>();
          data.withdrawals.forEach((w: WithdrawalRequest) => wdMap.set(w.id, w));
          localWds.forEach((w) => {
            if (!wdMap.has(w.id)) wdMap.set(w.id, w);
          });
          setWithdrawals(Array.from(wdMap.values()));
        }
        if (data.visitors && Array.isArray(data.visitors)) {
          setVisitors(data.visitors);
        }
        if (data.orders) setOrders(data.orders);
        if (data.referrals) setReferrals(data.referrals);
        if (data.config) setConfig(data.config);
        return;
      }
    } catch {
      // fallback to local storage
    }
    setUsers(storage.getAllUsers());
    setOrders(storage.getOrders());
    setDeposits(storage.getDeposits());
    setWithdrawals(storage.getWithdrawals());
    setReferrals(storage.getReferrals());
    setVisitors(storage.getVisitors());
    setConfig(storage.getConfig());
  };

  useEffect(() => {
    if (isOpen) {
      loadAllData();
      if (isAuthenticated) {
        const timer = setInterval(() => {
          loadAllData();
        }, 2500);
        return () => clearInterval(timer);
      }
    }
  }, [isOpen, isAuthenticated]);

  const handleApproveReferral = (referralId: string) => {
    sound.playSuccess();
    storage.approveReferralReward(referralId);
    loadAllData();
    onDataChanged();
  };

  const handleRejectReferral = (referralId: string) => {
    sound.playClick();
    storage.rejectReferralReward(referralId);
    loadAllData();
    onDataChanged();
  };

  if (!isOpen) return null;

  // Password verification
  const handleLogin = async (e?: React.FormEvent, directPassword?: string) => {
    if (e) e.preventDefault();
    const pwd = (directPassword !== undefined ? directPassword : passwordInput).trim();
    if (!pwd) {
      setAuthError('कृपया एडमिन पासवर्ड दर्ज करें।');
      return;
    }

    setIsVerifying(true);
    let isValid = storage.verifyAdminPassword(pwd);

    if (!isValid) {
      try {
        const res = await fetch('/api/admin/verify-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pwd }),
        });
        if (res.ok) {
          isValid = true;
        }
      } catch {
        // network issue fallback
      }
    }
    setIsVerifying(false);

    if (isValid) {
      sound.playSuccess();
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('watchpay_admin_auth', 'true');
      } catch {}
      setAuthError('');
      setPasswordInput('');
      loadAllData();
    } else {
      sound.playSoldOut();
      setAuthError('गलत पासवर्ड! कृपया सही एडमिन पासवर्ड दर्ज करें।');
    }
  };

  const handleAdminLogout = () => {
    sound.playClick();
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('watchpay_admin_auth');
    } catch {}
    setPasswordInput('');
    setAuthError('');
  };

  // 1. User Management Actions
  // STRICT RULE: No delete user functionality! Users can only have status toggled or details edited.
  const handleOpenEditUser = (u: User) => {
    sound.playClick();
    setEditingUser(u);
    setEditUsername(u.username || '');
    setEditMobile(u.mobile || '');
    setEditPassword(u.password || '123456');
    setEditBalance(String(u.balance ?? 0));
    setEditTotalDeposit(String(u.totalDeposit ?? 0));
    setEditTotalWithdrawal(String(u.totalWithdrawal ?? 0));
    setEditStatus(u.status || 'active');
    setEditReferralCode(u.referralCode || u.id);
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    sound.playSuccess();
    await storage.updateUserAsync(editingUser.id, {
      username: editUsername.trim() || editingUser.username,
      mobile: editMobile.replace(/\D/g, '').slice(-10) || editingUser.mobile,
      password: editPassword.trim() || editingUser.password,
      balance: parseFloat(editBalance) || 0,
      totalDeposit: parseFloat(editTotalDeposit) || 0,
      totalWithdrawal: parseFloat(editTotalWithdrawal) || 0,
      status: editStatus,
      referralCode: editReferralCode.trim() || editingUser.referralCode,
    });
    setEditingUser(null);
    await loadAllData();
    onDataChanged();
  };

  const handleToggleUserStatus = (userId: string, currentStatus: 'active' | 'suspended') => {
    sound.playClick();
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    storage.updateUser(userId, { status: newStatus });
    loadAllData();
    onDataChanged();
  };

  const handleApplyBalanceDelta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceEditUser) return;
    const delta = parseFloat(balanceDeltaInput);
    if (isNaN(delta) || delta === 0) return;

    sound.playSuccess();
    storage.adjustUserBalance(
      balanceEditUser.id,
      delta,
      balanceNoteInput.trim() || 'Admin manual adjustment'
    );
    setBalanceEditUser(null);
    setBalanceDeltaInput('');
    setBalanceNoteInput('');
    loadAllData();
    onDataChanged();
  };

  // 2. Order Management Actions
  const handleSaveOrderEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    sound.playSuccess();
    storage.updateOrder(editingOrder.id, {
      amount: editingOrder.amount,
      bonus: editingOrder.bonus,
      platform: editingOrder.platform,
      status: editingOrder.status,
      cashbackPercent: editingOrder.cashbackPercent,
    });
    setEditingOrder(null);
    loadAllData();
    onDataChanged();
  };

  const handleCreateNewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playSuccess();
    storage.addOrder({
      orderNumber: `${Math.floor(100000 + Math.random() * 900000)}`,
      amount: newOrderAmount,
      bonus: newOrderBonus,
      cashbackPercent: getBonusPercentage(newOrderAmount),
      platform: newOrderPlatform,
      status: 'AVAILABLE',
    });
    setIsCreatingOrder(false);
    loadAllData();
    onDataChanged();
  };

  const handleToggleOrderStatus = (orderId: string, currentStatus: Order['status']) => {
    sound.playClick();
    const nextStatus = currentStatus === 'AVAILABLE' ? 'SOLD_OUT' : 'AVAILABLE';
    storage.updateOrder(orderId, { status: nextStatus });
    loadAllData();
    onDataChanged();
  };

  // Direct Balance Edit Handlers
  const handleOpenBalanceEdit = (u: User) => {
    sound.playClick();
    setBalanceTargetUser(u);
    setNewBalanceInput(String(u.balance ?? 0));
    setBalanceChangeMode('SET');
    setBalanceDeltaAmount('');
    setBalanceEditReason('एडमिन द्वारा बैलेंस अपडेट');
    setBalanceSuccessToast('');
  };

  const handleSaveDirectBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceTargetUser) return;

    let finalBalance = Number(balanceTargetUser.balance || 0);

    if (balanceChangeMode === 'SET') {
      const parsed = parseFloat(newBalanceInput);
      if (isNaN(parsed) || parsed < 0) {
        alert('कृपया वैध बैलेंस राशि दर्ज करें (कम से कम ₹0)');
        return;
      }
      finalBalance = +parsed.toFixed(2);
    } else if (balanceChangeMode === 'ADD') {
      const delta = parseFloat(balanceDeltaAmount);
      if (isNaN(delta) || delta <= 0) {
        alert('कृपया जोड़ने के लिए वैध राशि दर्ज करें');
        return;
      }
      finalBalance = +(finalBalance + delta).toFixed(2);
    } else if (balanceChangeMode === 'DEDUCT') {
      const delta = parseFloat(balanceDeltaAmount);
      if (isNaN(delta) || delta <= 0) {
        alert('कृपया घटाने के लिए वैध राशि दर्ज करें');
        return;
      }
      finalBalance = Math.max(0, +(finalBalance - delta).toFixed(2));
    }

    setIsSavingBalance(true);
    sound.playSuccess();

    // 1. Instant optimistic update to local state
    setUsers((prev) =>
      prev.map((u) => (u.id === balanceTargetUser.id ? { ...u, balance: finalBalance } : u))
    );

    setBalanceSuccessToast(`✅ बैलेंस तुरंत अपडेट हो गया: ₹${finalBalance.toLocaleString('en-IN')}`);

    // 2. Persist to storage and central server
    await storage.updateUserAsync(balanceTargetUser.id, {
      balance: finalBalance,
    });

    setIsSavingBalance(false);
    onDataChanged();

    setTimeout(() => {
      setBalanceTargetUser(null);
      setBalanceSuccessToast('');
    }, 1100);
  };

  // 3. Deposit Approval / Rejection (INSTANT 0MS RESPONSE & BACKGROUND SERVER SYNC)
  const handleReviewDeposit = (depositId: string, status: 'APPROVED' | 'REJECTED') => {
    sound.playSuccess();

    // 1. Instant Optimistic State Update for Deposits Table
    setDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? {
              ...d,
              status,
              credited: status === 'APPROVED' ? true : d.credited,
              reviewedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              reviewNote: status === 'APPROVED' ? 'Approved by Admin' : 'Rejected by Admin',
            }
          : d
      )
    );

    // 2. Instant Optimistic User Balance & Orders Update
    const depItem = deposits.find((d) => d.id === depositId);
    if (depItem) {
      if (status === 'APPROVED') {
        const depAmt = Number(depItem.amount || 0);
        const cleanDepM = (depItem.mobile || '').replace(/\D/g, '').slice(-10);
        setUsers((prev) =>
          prev.map((u) => {
            const cleanUM = (u.mobile || '').replace(/\D/g, '').slice(-10);
            if (String(u.id) === String(depItem.userId) || (cleanDepM && cleanUM === cleanDepM)) {
              return {
                ...u,
                balance: +(Number(u.balance || 0) + depAmt).toFixed(2),
                totalDeposit: +(Number(u.totalDeposit || 0) + depAmt).toFixed(2),
                totalOrdersClaimed: (u.totalOrdersClaimed || 0) + 1,
              };
            }
            return u;
          })
        );

        if (depItem.orderId) {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === depItem.orderId || (depItem.orderNumber && o.orderNumber === depItem.orderNumber)
                ? { ...o, status: 'COMPLETED', claimedAt: new Date().toISOString() }
                : o
            )
          );
        }
      } else if (status === 'REJECTED' && depItem.orderId) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === depItem.orderId || (depItem.orderNumber && o.orderNumber === depItem.orderNumber)
              ? { ...o, status: 'AVAILABLE', claimedBy: undefined, claimedByPhone: undefined }
              : o
          )
        );
      }
    }

    onDataChanged();

    // 3. Fast non-blocking background server sync
    storage.reviewDepositAsync(depositId, status).then(() => {
      onDataChanged();
    }).catch((e) => console.warn('Background reviewDeposit error:', e));
  };

  // 4. Withdrawal Approval / Rejection (INSTANT 0MS RESPONSE & BACKGROUND SERVER SYNC)
  const handleReviewWithdrawal = (withdrawalId: string, status: 'APPROVED' | 'REJECTED') => {
    sound.playSuccess();

    // 1. Instant Optimistic State Update for Withdrawals Table
    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId
          ? {
              ...w,
              status,
              reviewedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              reviewNote: status === 'APPROVED' ? 'Dispatched to Bank via IMPS' : 'Rejected by Admin',
            }
          : w
      )
    );

    // 2. Instant Optimistic User Balance Update
    const wdItem = withdrawals.find((w) => w.id === withdrawalId);
    if (wdItem) {
      const wdAmt = Number(wdItem.amount || 0);
      const cleanWdM = (wdItem.mobile || '').replace(/\D/g, '').slice(-10);
      setUsers((prev) =>
        prev.map((u) => {
          const cleanUM = (u.mobile || '').replace(/\D/g, '').slice(-10);
          if (String(u.id) === String(wdItem.userId) || (cleanWdM && cleanUM === cleanWdM)) {
            if (status === 'REJECTED') {
              // Refund to wallet immediately
              return {
                ...u,
                balance: +(Number(u.balance || 0) + wdAmt).toFixed(2),
              };
            } else if (status === 'APPROVED') {
              return {
                ...u,
                totalWithdrawal: +(Number(u.totalWithdrawal || 0) + wdAmt).toFixed(2),
              };
            }
          }
          return u;
        })
      );
    }

    onDataChanged();

    // 3. Fast non-blocking background server sync
    storage.reviewWithdrawalAsync(withdrawalId, status).then(() => {
      onDataChanged();
    }).catch((e) => console.warn('Background reviewWithdrawal error:', e));
  };

  // 5. Config update
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playSuccess();
    storage.saveConfig(config);
    try {
      await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
    } catch {}
    loadAllData();
    onDataChanged();
  };

  // 6. Broadcast notification to all users
  const handleBroadcastNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;
    sound.playSuccess();
    storage.addNotification({
      userId: 'all',
      title: broadcastTitle.trim(),
      message: broadcastMessage.trim(),
      type: 'SYSTEM',
    });
    setBroadcastTitle('');
    setBroadcastMessage('');
    onDataChanged();
    alert('Notification sent to all registered users!');
  };

  // CSV Export for 100,000 users compliance
  const handleExportUsersCSV = () => {
    const headers = ['User ID', 'Username', 'Mobile', 'Balance', 'Total Deposit', 'Total Withdrawal', 'Status', 'Registered At', 'Browser', 'Device'];
    const rows = users.map((u) => [
      u.id,
      u.username,
      u.mobile,
      u.balance,
      u.totalDeposit,
      u.totalWithdrawal,
      u.status,
      u.registeredAt,
      `"${u.browserInfo}"`,
      `"${u.device}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `watchpay_users_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const m = (u.mobile || '').toLowerCase();
    const un = (u.username || '').toLowerCase();
    const id = String(u.id || '').toLowerCase();
    return m.includes(q) || un.includes(q) || id.includes(q);
  });

  const paginatedUsers = filteredUsers.slice((userPage - 1) * USERS_PER_PAGE, userPage * USERS_PER_PAGE);
  const totalUserPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE) || 1;

  const platforms: OrderPlatform[] = [
    'STAKE',
    '1WIN',
    'MELBET',
    'BC.GAME',
    'DAFABET',
    'BETWAY',
    'PARIMATCH',
    '4RABET',
    '1XBET',
    'MOSTBET',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl h-[92vh] rounded-3xl bg-[#090e17] border border-amber-500/30 p-4 sm:p-6 shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {!isAuthenticated ? (
          /* AUTH LOGIN SCREEN */
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-sm p-6 rounded-3xl bg-[#0d1421] border border-slate-800 text-center space-y-4 shadow-xl">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock size={28} />
              </div>

              <div>
                <h2 className="text-xl font-black text-white">व्यवस्थापक पैनल (Admin Console)</h2>
                <p className="text-xs text-slate-400 mt-1">
                  प्रवेश करने के लिए एडमिन पासवर्ड दर्ज करें
                </p>
              </div>

              {authError && (
                <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs text-center animate-shake">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-3">
                <div className="flex items-center rounded-2xl bg-[#080d14] border border-slate-800 focus-within:border-amber-500 px-3.5 py-2.5">
                  <Lock size={16} className="text-slate-500 mr-2 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter Admin Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none font-mono tracking-wider"
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="w-full py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Lock size={14} />
                  <span>{isVerifying ? 'Verifying...' : 'UNLOCK ADMIN CONSOLE'}</span>
                </button>
              </form>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/60">
                सुरक्षित एडमिन एक्सेस • केवल अधिकृत व्यवस्थापक के लिए
              </div>
            </div>
          </div>
        ) : (
          /* AUTHENTICATED ADMIN CONSOLE */
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pr-8 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Shield size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <span>WatchPay Admin Master</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono font-bold flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>ALL-WEB LIVE SYNC</span>
                    </span>
                  </h2>
                  <div className="flex items-center gap-3 mt-0.5">
                    <p className="text-[11px] text-slate-400">
                      सभी ब्राउज़रों और मोबाइलों से रीयल-टाइम डेटा कनेक्टेड
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        loadAllData();
                      }}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <span>🔄</span>
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAdminLogout}
                      className="px-2 py-0.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Lock Admin Console (लॉगआउट)"
                    >
                      <Lock size={10} />
                      <span>Lock Admin</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 bg-[#070b12] p-1 rounded-2xl border border-slate-800 overflow-x-auto">
                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('USERS');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'USERS'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users size={14} />
                  <span>Users ({users.length})</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('VISITORS');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'VISITORS'
                      ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MousePointerClick size={14} className={activeTab === 'VISITORS' ? 'text-black' : 'text-emerald-400'} />
                  <span>Live Clicks ({visitors.length})</span>
                  {visitors.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  )}
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('ORDERS');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'ORDERS'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShoppingBag size={14} />
                  <span>Orders ({orders.length})</span>
                  {orders.filter((o) => o.screenshotUrl).length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-blue-500 text-white text-[10px] font-mono font-bold">
                      📸 {orders.filter((o) => o.screenshotUrl).length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('DEPOSITS');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'DEPOSITS'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowUpRight size={14} />
                  <span>Deposits ({deposits.filter((d) => d.status === 'PENDING').length} pending)</span>
                  {deposits.filter((d) => d.status === 'PENDING' && d.screenshotUrl).length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-400 text-black text-[10px] font-black">
                      📸 {deposits.filter((d) => d.status === 'PENDING' && d.screenshotUrl).length} Proof
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('WITHDRAWALS');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'WITHDRAWALS'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowDownLeft size={14} />
                  <span>Withdrawals ({withdrawals.filter((w) => w.status === 'PENDING').length} pending)</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('INVITES');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'INVITES'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>🤝</span>
                  <span>Invites (₹200) ({referrals.filter((r) => r.status === 'PENDING_APPROVAL').length} ready)</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab('CONFIG');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'CONFIG'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            {/* TAB 1: USERS REGISTRY - 100,000 CAPACITY, NO DELETE ALLOWED */}
            {activeTab === 'USERS' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                {/* Search & Export Toolbar */}
                <div className="flex items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search users by Mobile, ID, or Username..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setUserPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-emerald-400 font-mono hidden sm:inline">
                      Total Capacity: 100,000+ Users Ready
                    </span>
                    <button
                      onClick={handleExportUsersCSV}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors border border-slate-700"
                      title="Export Users as CSV"
                    >
                      <Download size={14} />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Permanent retention notice */}
                <div className="px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Shield size={13} className="text-emerald-400" />
                    <span>
                      उपयोगकर्ता विवरण स्थायी रूप से सुरक्षित है (User records are never deleted from Admin).
                    </span>
                  </span>
                  <span className="font-mono text-white font-bold">{users.length} Users Registered</span>
                </div>

                {/* Users Table */}
                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">User</th>
                        <th className="p-3">Registered Info</th>
                        <th className="p-3">Wallet Bal</th>
                        <th className="p-3">Deposited / Withdrawn</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {paginatedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-500">
                            No users found matching query
                          </td>
                        </tr>
                      ) : (
                        paginatedUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-white font-mono">{u.mobile}</div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                ID: {u.id} • @{u.username}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="text-[11px] text-slate-300">{u.device}</div>
                              <div className="text-[10px] text-slate-500 truncate max-w-[180px]">
                                {u.browserInfo}
                              </div>
                              <div className="text-[9px] text-slate-500 font-mono">{u.registeredAt}</div>
                            </td>
                            <td className="p-3">
                              <div className="font-mono font-bold text-emerald-400">
                                ₹{Number(u.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                Commission: ₹{Number(u.totalCommission || 0).toFixed(1)}
                              </div>
                            </td>
                            <td className="p-3 font-mono text-[11px]">
                              <div className="text-blue-400">Dep: ₹{Number(u.totalDeposit || 0).toLocaleString('en-IN')}</div>
                              <div className="text-red-400">Wd: ₹{Number(u.totalWithdrawal || 0).toLocaleString('en-IN')}</div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  u.status === 'active'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : 'bg-red-950 text-red-400 border border-red-500/30'
                                }`}
                              >
                                {u.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenBalanceEdit(u)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold border border-emerald-500/40 flex items-center gap-1 shadow-sm transition-all"
                                  title="यूजर का वॉलेट बैलेंस तुरंत एडिट करें (Direct Balance Edit)"
                                >
                                  <span>💰</span>
                                  <span>बैलेंस एडिट</span>
                                </button>
                                <button
                                  onClick={() => handleOpenEditUser(u)}
                                  className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-bold border border-amber-500/40 flex items-center gap-1 transition-colors"
                                  title="Edit User Details, Password & Balance"
                                >
                                  <span>✏️</span>
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleToggleUserStatus(u.id, u.status)}
                                  className={`px-2 py-1 rounded text-[11px] font-bold ${
                                    u.status === 'active'
                                      ? 'bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-500/40'
                                      : 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40'
                                  }`}
                                >
                                  {u.status === 'active' ? 'Suspend' : 'Unsuspend'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalUserPages > 1 && (
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span>
                      Page {userPage} of {totalUserPages} ({filteredUsers.length} total)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={userPage <= 1}
                        onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-medium"
                      >
                        Prev
                      </button>
                      <button
                        disabled={userPage >= totalUserPages}
                        onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                        className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-medium"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: VISITORS / LIVE LINK CLICKS */}
            {activeTab === 'VISITORS' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                {/* Stats Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">कुल लिंक क्लिक्स (Total Clicks)</div>
                    <div className="text-xl font-black text-white mt-1 font-mono">{visitors.length}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#070b12] border border-emerald-500/30">
                    <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">मोबाइल नंबर प्राप्त (With Phone)</div>
                    <div className="text-xl font-black text-emerald-400 mt-1 font-mono">
                      {visitors.filter((v) => v.mobile && v.mobile.length === 10).length}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">पंजीकृत विज़िटर (Registered)</div>
                    <div className="text-xl font-black text-blue-400 mt-1 font-mono">
                      {visitors.filter((v) => v.status === 'REGISTERED').length}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#070b12] border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">रीयल-टाइम स्थिति (Live Status)</div>
                    <div className="text-xs font-bold text-amber-400 mt-2 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>ऑटो-ट्रैकिंग सक्रिय</span>
                    </div>
                  </div>
                </div>

                {/* Banner explanation */}
                <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MousePointerClick size={16} className="text-emerald-400 shrink-0" />
                    <span>
                      जैसे ही कोई उपयोगकर्ता आपके लिंक पर क्लिक करके वेबसाइट खोलता है, उसका नंबर व विवरण यहाँ तुरंत दिखाई देता है।
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      loadAllData();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500 text-black font-bold text-[11px] hover:bg-emerald-400 transition-colors shrink-0"
                  >
                    Refresh Clicks
                  </button>
                </div>

                {/* Visitors Table */}
                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">मोबाइल नंबर (Mobile)</th>
                        <th className="p-3">क्लिक समय (Click Time)</th>
                        <th className="p-3">स्थिति (Status)</th>
                        <th className="p-3">डिवाइस व ब्राउज़र (Device)</th>
                        <th className="p-3">लिंक स्रोत (Source URL)</th>
                        <th className="p-3 text-right">कार्रवाई (Action)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {visitors.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-10 text-slate-500">
                            कोई लिंक क्लिक या विज़िटर अभी उपलब्ध नहीं है। जब कोई लिंक खोलेगा यहाँ दिखेगा।
                          </td>
                        </tr>
                      ) : (
                        visitors.map((v) => (
                          <tr key={v.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3">
                              {v.mobile ? (
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-black text-sm text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-xl">
                                    +91 {v.mobile}
                                  </span>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(v.mobile);
                                      sound.playSuccess();
                                      alert(`मोबाइल नंबर कॉपी किया गया: ${v.mobile}`);
                                    }}
                                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                                    title="Copy Mobile"
                                  >
                                    <Copy size={13} />
                                  </button>
                                </div>
                              ) : (
                                <span className="font-mono text-slate-500 italic bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                                  लिंक खोला (मोबाइल दर्ज नहीं)
                                </span>
                              )}
                              <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                                Clicks: {v.clickCount} • IP: {v.ipAddress}
                              </div>
                            </td>
                            <td className="p-3 font-mono">
                              <div className="font-bold text-white text-[11px]">{v.lastActiveAt}</div>
                              <div className="text-[10px] text-slate-400">
                                First: {v.firstClickedAt}
                              </div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase inline-flex items-center gap-1 ${
                                  v.status === 'REGISTERED'
                                    ? 'bg-blue-950 text-blue-400 border border-blue-500/30'
                                    : v.status === 'DEPOSITING'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                    : 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                }`}
                              >
                                {v.status === 'REGISTERED' ? '👤 REGISTERED' : '🔗 LINK CLICKED'}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="text-slate-200 font-medium text-[11px]">{v.device}</div>
                              <div className="text-[10px] text-slate-500 truncate max-w-[160px]" title={v.browserInfo}>
                                {v.browserInfo}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="text-[11px] text-amber-300 font-mono truncate max-w-[180px]" title={v.sourceUrl}>
                                {v.sourceUrl}
                              </div>
                              {v.referralCode && (
                                <div className="text-[10px] text-slate-400 font-mono">
                                  Ref Code: <span className="text-emerald-400 font-bold">{v.referralCode}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {v.mobile && (
                                  <>
                                    <a
                                      href={`https://wa.me/91${v.mobile}?text=${encodeURIComponent('नमस्ते! WatchPay में आपका स्वागत है।')}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1"
                                      title="WhatsApp User"
                                    >
                                      <MessageSquare size={12} />
                                      <span>WhatsApp</span>
                                    </a>
                                    <a
                                      href={`tel:${v.mobile}`}
                                      className="px-2 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-[11px] font-bold flex items-center gap-1"
                                      title="Call Mobile"
                                    >
                                      <Phone size={12} />
                                      <span>Call</span>
                                    </a>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS MANAGEMENT & EDIT TOOL */}
            {activeTab === 'ORDERS' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-slate-400">
                    एडमिन को सभी ऑर्डर एडिट करने और लाइव स्टेटस (Available / Sold Out) बदलने का पूर्ण अधिकार है
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsCreatingOrder(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
                  >
                    <Plus size={14} />
                    <span>+ New Live Order</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Order #</th>
                        <th className="p-3">Platform</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Bonus</th>
                        <th className="p-3">Claimed By / Proof</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {orders.map((o) => {
                        const linkedDeposit = deposits.find(
                          (d) => d.orderId === o.id || (o.orderNumber && d.orderNumber === o.orderNumber)
                        );
                        return (
                          <tr key={o.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-3 font-mono font-bold text-white">#{o.orderNumber}</td>
                            <td className="p-3 font-bold text-emerald-400">{o.platform}</td>
                            <td className="p-3 font-mono font-bold text-white">
                              ₹{Number(o.amount || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="p-3 font-mono text-emerald-400 text-[11px]">
                              +₹{Number(o.bonus || 0)}
                            </td>
                            <td className="p-3">
                              {o.claimedByPhone ? (
                                <div className="space-y-0.5">
                                  <span className="font-mono text-emerald-400 font-bold block">
                                    {o.claimedByPhone}
                                  </span>
                                  {o.claimedBy && (
                                    <span className="text-[10px] text-slate-400 block">{o.claimedBy}</span>
                                  )}
                                  {o.screenshotUrl ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] text-blue-300 font-bold bg-blue-950/80 px-1.5 py-0.5 rounded border border-blue-500/40">
                                      📸 Proof Attached
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-500">No proof</span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-600 font-mono">-</span>
                              )}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  o.status === 'AVAILABLE'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : o.status === 'SOLD_OUT'
                                    ? 'bg-red-950 text-red-400 border border-red-500/30'
                                    : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                }`}
                              >
                                {o.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {o.screenshotUrl && (
                                  <button
                                    onClick={() => {
                                      sound.playClick();
                                      setPreviewScreenshotUrl(o.screenshotUrl || null);
                                    }}
                                    className="px-2.5 py-1 rounded bg-blue-950/90 hover:bg-blue-900 text-blue-300 text-[11px] font-bold border border-blue-500/50 flex items-center gap-1 shadow-sm"
                                    title="View Uploaded Payment Screenshot Proof"
                                  >
                                    <span>📸</span>
                                    <span>Proof</span>
                                  </button>
                                )}
                                {o.status === 'PROCESSING' && linkedDeposit && linkedDeposit.status === 'PENDING' && (
                                  <button
                                    onClick={() => handleReviewDeposit(linkedDeposit.id, 'APPROVED')}
                                    className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer"
                                    title="Approve Order & Credit User Wallet"
                                  >
                                    <CheckCircle size={11} />
                                    <span>Approve</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    sound.playClick();
                                    setEditingOrder(o);
                                  }}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 text-[11px] font-bold border border-slate-700 flex items-center gap-1"
                                >
                                  <Edit2 size={11} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleToggleOrderStatus(o.id, o.status)}
                                  className={`px-2 py-1 rounded text-[11px] font-bold ${
                                    o.status === 'AVAILABLE'
                                      ? 'bg-red-950/80 text-red-400 border border-red-500/40 hover:bg-red-900'
                                      : 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-900'
                                  }`}
                                >
                                  {o.status === 'AVAILABLE' ? 'Make Sold Out' : 'Make Live'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: DEPOSITS APPROVAL / REJECTION */}
            {activeTab === 'DEPOSITS' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                <div className="text-xs text-slate-400">
                  यूजर द्वारा जमा अनुरोध। अप्रूव करने पर यूजर के वॉलेट में स्वतः बैलेंस जुड़ जाएगा।
                </div>

                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">User & Contact</th>
                        <th className="p-3">Method & UTR</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Time</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {deposits.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-500">
                            No deposit requests
                          </td>
                        </tr>
                      ) : (
                        deposits.map((dep) => (
                          <tr key={dep.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-3 font-mono">
                              <div className="font-bold text-white">{dep.mobile}</div>
                              <div className="text-[10px] text-slate-400">ID: {dep.userId}</div>
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-bold">
                                {dep.method}
                              </span>
                              <div className="font-mono text-emerald-400 text-[11px] mt-0.5">
                                UTR: {dep.utr}
                              </div>
                            </td>
                            <td className="p-3 font-mono font-bold text-white text-sm">
                              ₹{Number(dep.amount || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="p-3 font-mono text-[10px] text-slate-400">{dep.createdAt}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  dep.status === 'APPROVED'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : dep.status === 'REJECTED'
                                    ? 'bg-red-950 text-red-400 border border-red-500/30'
                                    : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                }`}
                              >
                                {dep.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {dep.screenshotUrl && (
                                  <button
                                    onClick={() => {
                                      sound.playClick();
                                      setPreviewScreenshotUrl(dep.screenshotUrl || null);
                                    }}
                                    className="px-2 py-1 rounded bg-blue-950/80 hover:bg-blue-900 text-blue-300 text-[11px] font-bold border border-blue-500/40 flex items-center gap-1 shadow-sm"
                                    title="View Payment Screenshot Proof"
                                  >
                                    <span>📸</span>
                                    <span>Proof</span>
                                  </button>
                                )}
                                {dep.status === 'PENDING' ? (
                                  <>
                                    <button
                                      onClick={() => handleReviewDeposit(dep.id, 'APPROVED')}
                                      className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[11px] shadow-sm flex items-center gap-1 transition-all cursor-pointer"
                                      title="तुरंत अप्रूव करें और यूजर वॉलेट में बैलेंस जोड़ें"
                                    >
                                      <CheckCircle size={12} />
                                      <span>Approve (क्रेडिट)</span>
                                    </button>
                                    <button
                                      onClick={() => handleReviewDeposit(dep.id, 'REJECTED')}
                                      className="px-2.5 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 font-bold text-[11px] border border-red-500/40 flex items-center gap-1 transition-all cursor-pointer"
                                      title="अस्वीकार करें"
                                    >
                                      <XCircle size={12} />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                ) : dep.status === 'APPROVED' ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
                                    <CheckCircle size={12} />
                                    <span>Approved (क्रेडिट)</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] text-red-400 font-bold bg-red-950/80 px-2 py-0.5 rounded border border-red-500/40">
                                    <XCircle size={12} />
                                    <span>Rejected</span>
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: WITHDRAWALS APPROVAL / REJECTION */}
            {activeTab === 'WITHDRAWALS' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                <div className="text-xs text-slate-400">
                  उपयोगकर्ता द्वारा निकासी अनुरोध। बैंक खाते में राशि भेजकर Approve करें या Reject करने पर राशि वॉलेट में वापस आ जाएगी।
                </div>

                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">User</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Bank Details</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {withdrawals.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-slate-500">
                            No withdrawal requests
                          </td>
                        </tr>
                      ) : (
                        withdrawals.map((w) => (
                          <tr key={w.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-3 font-mono">
                              <div className="font-bold text-white">{w.mobile}</div>
                              <div className="text-[10px] text-slate-400">{w.createdAt}</div>
                            </td>
                            <td className="p-3 font-mono font-bold text-emerald-400 text-sm">
                              ₹{Number(w.amount || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="p-3">
                              <div className="font-bold text-white">{w.bankDetails?.bankName || 'Bank Account'}</div>
                              <div className="font-mono text-[11px] text-slate-300">
                                A/C: {w.bankDetails?.accountNumber || 'N/A'} • IFSC: {w.bankDetails?.ifsc || 'N/A'}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Name: {w.bankDetails?.accountHolder || 'N/A'}
                                {w.bankDetails?.upiId ? ` • UPI: ${w.bankDetails.upiId}` : ''}
                              </div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  w.status === 'APPROVED'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : w.status === 'REJECTED'
                                    ? 'bg-red-950 text-red-400 border border-red-500/30'
                                    : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                }`}
                              >
                                {w.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {w.status === 'PENDING' ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleReviewWithdrawal(w.id, 'APPROVED')}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[11px] shadow-sm flex items-center gap-1 transition-all cursor-pointer"
                                    title="स्वीकृत करें (Paid via IMPS)"
                                  >
                                    <CheckCircle size={12} />
                                    <span>Approve & Paid</span>
                                  </button>
                                  <button
                                    onClick={() => handleReviewWithdrawal(w.id, 'REJECTED')}
                                    className="px-2.5 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 font-bold text-[11px] border border-red-500/40 flex items-center gap-1 transition-all cursor-pointer"
                                    title="रद्द करें और राशि वॉलेट में वापस लौटाएं"
                                  >
                                    <XCircle size={12} />
                                    <span>Reject & Refund</span>
                                  </button>
                                </div>
                              ) : w.status === 'APPROVED' ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
                                  <CheckCircle size={12} />
                                  <span>Paid (भुगतान सफल)</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/40">
                                  <XCircle size={12} />
                                  <span>Rejected (रिफंड हुआ)</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 5: INVITES & REFERRALS (₹200 APPROVALS) */}
            {activeTab === 'INVITES' && (
              <div className="flex-1 flex flex-col min-h-0 space-y-3">
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                  <span>
                    🤝 जब कोई आमंत्रित उपयोगकर्ता 5 लाइव ऑर्डर पूरा करता है, तो ₹200 रेफरल इनाम यहाँ अनुमोदन हेतु आता है।
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {referrals.filter((r) => r.status === 'PENDING_APPROVAL').length} Pending Approval
                  </span>
                </div>

                <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-[#070b12]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1019] text-slate-400 text-[11px] uppercase tracking-wider sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Inviter (कमाई पाने वाला)</th>
                        <th className="p-3">Invited Friend (मित्र)</th>
                        <th className="p-3">Orders Progress</th>
                        <th className="p-3">Reward</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Admin Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {referrals.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-500">
                            No referrals recorded yet
                          </td>
                        </tr>
                      ) : (
                        referrals.map((ref) => (
                          <tr key={ref.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-3 font-mono">
                              <div className="font-bold text-white">{ref.inviterMobile}</div>
                              <div className="text-[10px] text-slate-400">ID: {ref.inviterId}</div>
                            </td>
                            <td className="p-3 font-mono">
                              <div className="font-bold text-white">{ref.refereeMobile}</div>
                              <div className="text-[10px] text-slate-400">@{ref.refereeUsername}</div>
                              <div className="text-[9px] text-slate-500">{ref.createdAt}</div>
                            </td>
                            <td className="p-3 font-mono">
                              <div className={ref.ordersCompleted >= 5 ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                                {ref.ordersCompleted} / 5 Orders
                              </div>
                              <div className="w-20 h-1.5 rounded-full bg-slate-900 mt-1 overflow-hidden border border-slate-800">
                                <div
                                  className={`h-full ${ref.ordersCompleted >= 5 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                                  style={{ width: `${(ref.ordersCompleted / 5) * 100}%` }}
                                ></div>
                              </div>
                            </td>
                            <td className="p-3 font-mono font-bold text-amber-300">
                              ₹{ref.rewardAmount}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  ref.status === 'APPROVED'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : ref.status === 'PENDING_APPROVAL'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                    : ref.status === 'REJECTED'
                                    ? 'bg-red-950 text-red-400 border border-red-500/30'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {ref.status === 'PENDING_APPROVAL' ? '5 Orders Done (Pending)' : ref.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {ref.status === 'PENDING_APPROVAL' ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleApproveReferral(ref.id)}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[11px] shadow-sm flex items-center gap-1"
                                  >
                                    <CheckCircle size={12} />
                                    <span>Approve ₹200</span>
                                  </button>
                                  <button
                                    onClick={() => handleRejectReferral(ref.id)}
                                    className="px-2 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 font-bold text-[11px] border border-red-500/40"
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {ref.status === 'APPROVED' ? '₹200 Credited' : ref.status}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 6: SYSTEM CONFIG & BROADCAST */}
            {activeTab === 'CONFIG' && (
              <div className="flex-1 overflow-auto space-y-4 pr-1">
                <form onSubmit={handleSaveConfig} className="p-4 rounded-2xl bg-[#070b12] border border-slate-800 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Platform Settings & Rates
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1">Cashback Rate (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={config.cashbackRate}
                        onChange={(e) => setConfig({ ...config, cashbackRate: parseFloat(e.target.value) || 5.9 })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">USDT to INR Rate (₹)</label>
                      <input
                        type="number"
                        value={config.usdtRateInr}
                        onChange={(e) => setConfig({ ...config, usdtRateInr: parseFloat(e.target.value) || 112 })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Deposit UPI ID</label>
                      <input
                        type="text"
                        value={config.depositUpiId}
                        onChange={(e) => setConfig({ ...config, depositUpiId: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">USDT TRC-20 Address</label>
                      <input
                        type="text"
                        value={config.usdtTrc20Address}
                        onChange={(e) => setConfig({ ...config, usdtTrc20Address: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/30">
                      <label className="block text-amber-300 font-bold mb-1 flex items-center gap-1.5">
                        <Lock size={13} />
                        <span>Admin Access Password (एडमिन पैनल पासवर्ड)</span>
                      </label>
                      <input
                        type="text"
                        value={config.adminPassword || '766734'}
                        onChange={(e) => setConfig({ ...config, adminPassword: e.target.value.trim() })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-amber-500/50 text-amber-300 font-mono font-bold tracking-wider"
                        placeholder="766734"
                        required
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        इस पासवर्ड से ही एडमिन पैनल खोला और अनलॉक किया जाता है (डिफ़ॉल्ट: 766734)। नया पासवर्ड सेट करने के बाद "Save Configuration" पर क्लिक करें।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.isAutoSoldOutActive}
                        onChange={(e) => setConfig({ ...config, isAutoSoldOutActive: e.target.checked })}
                        className="rounded border-slate-800 text-emerald-500 focus:ring-0"
                      />
                      <span>Enable Live Orders Automatic "SOLD OUT" Simulation</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase"
                  >
                    Save Configuration
                  </button>
                </form>

                {/* Broadcast Push Notification to All Users */}
                <form
                  onSubmit={handleBroadcastNotification}
                  className="p-4 rounded-2xl bg-[#070b12] border border-slate-800 space-y-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Bell size={14} />
                    <span>Broadcast Push Notification to All Users</span>
                  </h3>

                  <div>
                    <input
                      type="text"
                      placeholder="Notification Title (e.g. Flash 10% Extra Cashback Event!)"
                      value={broadcastTitle}
                      onChange={(e) => setBroadcastTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                      required
                    />
                  </div>

                  <div>
                    <textarea
                      placeholder="Notification Message content..."
                      rows={2}
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase"
                  >
                    Send Push Notification Now
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* MODAL: BALANCE EDIT */}
        {balanceEditUser && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-sm p-5 rounded-3xl bg-[#0c121d] border border-amber-500/40 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white">Adjust User Balance</h3>
                <button onClick={() => setBalanceEditUser(null)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <div className="text-xs text-slate-300 font-mono">
                User: {balanceEditUser.mobile} (Current: ₹{balanceEditUser.balance})
              </div>

              <form onSubmit={handleApplyBalanceDelta} className="space-y-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Amount Delta (+ for Credit, - for Debit)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. +500 or -200"
                    value={balanceDeltaInput}
                    onChange={(e) => setBalanceDeltaInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Reason / Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Admin loyalty reward bonus"
                    value={balanceNoteInput}
                    onChange={(e) => setBalanceNoteInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase"
                >
                  Apply Balance Adjustment
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: EDIT ORDER */}
        {editingOrder && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-md p-5 rounded-3xl bg-[#0c121d] border border-emerald-500/40 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white">Edit Order #{editingOrder.orderNumber}</h3>
                <button onClick={() => setEditingOrder(null)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSaveOrderEdit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Order Amount (₹)</label>
                  <input
                    type="number"
                    value={editingOrder.amount}
                    onChange={(e) => setEditingOrder({ ...editingOrder, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Guaranteed Bonus (₹)</label>
                  <input
                    type="number"
                    value={editingOrder.bonus}
                    onChange={(e) => setEditingOrder({ ...editingOrder, bonus: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Merchant Platform</label>
                  <select
                    value={editingOrder.platform}
                    onChange={(e) => setEditingOrder({ ...editingOrder, platform: e.target.value as OrderPlatform })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  >
                    {platforms.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Status</label>
                  <select
                    value={editingOrder.status}
                    onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as Order['status'] })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-bold"
                  >
                    <option value="AVAILABLE">AVAILABLE (Live for users to pay)</option>
                    <option value="SOLD_OUT">SOLD_OUT (Red badge)</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase"
                >
                  Save Order Changes
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CREATE NEW ORDER */}
        {isCreatingOrder && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-md p-5 rounded-3xl bg-[#0c121d] border border-emerald-500/40 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white">Create New Live Order</h3>
                <button onClick={() => setIsCreatingOrder(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateNewOrder} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Order Amount (₹)</label>
                  <input
                    type="number"
                    value={newOrderAmount}
                    onChange={(e) => {
                      const amt = Number(e.target.value);
                      setNewOrderAmount(amt);
                      setNewOrderBonus(calculateGuaranteedBonus(amt));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Guaranteed Bonus (₹)</label>
                  <input
                    type="number"
                    value={newOrderBonus}
                    onChange={(e) => setNewOrderBonus(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Payout Platform Partner</label>
                  <select
                    value={newOrderPlatform}
                    onChange={(e) => setNewOrderPlatform(e.target.value as OrderPlatform)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-medium"
                  >
                    {platforms.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase shadow-md shadow-emerald-500/20"
                >
                  Publish Live Order
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SCREENSHOT PREVIEW LIGHTBOX */}
        {previewScreenshotUrl && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="relative max-w-xl w-full max-h-[85vh] bg-[#0c121d] border border-slate-700 rounded-3xl p-4 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📸</span>
                  <span>Payment Screenshot Proof</span>
                </div>
                <button
                  onClick={() => setPreviewScreenshotUrl(null)}
                  className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-2 flex items-center justify-center">
                <img
                  src={previewScreenshotUrl}
                  alt="Payment Proof"
                  className="max-h-[65vh] w-auto rounded-xl object-contain border border-slate-800"
                />
              </div>
            </div>
          </div>
        )}

        {/* MODAL: EDIT USER PROFILE & CREDENTIALS */}
        {editingUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="w-full max-w-md p-5 rounded-3xl bg-[#0c121d] border border-amber-500/40 space-y-4 shadow-2xl max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    ✏️
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">उपयोगकर्ता विवरण एडिट करें (Edit User)</h3>
                    <p className="text-[10px] text-slate-400 font-mono">User ID: {editingUser.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setEditingUser(null)}
                  className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSaveUserEdit} className="space-y-3 text-xs overflow-y-auto pr-1">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">User ID (Permanent)</label>
                  <input
                    type="text"
                    value={editingUser.id}
                    disabled
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 font-mono cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Username / Name</label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">10-Digit Mobile</label>
                    <input
                      type="tel"
                      value={editMobile}
                      onChange={(e) => setEditMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-white font-mono focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">
                    लॉगिन पासवर्ड (User Login Password)
                  </label>
                  <input
                    type="text"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500"
                    placeholder="Set user password"
                    required
                  />
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    यूज़र इसी पासवर्ड और मोबाइल नंबर से वेबसाइट पर लॉगिन कर सकेगा।
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Wallet Bal (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={editBalance}
                      onChange={(e) => setEditBalance(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-emerald-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Total Dep (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={editTotalDeposit}
                      onChange={(e) => setEditTotalDeposit(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-blue-400 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Total Wd (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={editTotalWithdrawal}
                      onChange={(e) => setEditTotalWithdrawal(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-red-400 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Referral Code</label>
                    <input
                      type="text"
                      value={editReferralCode}
                      onChange={(e) => setEditReferralCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-white font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Account Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as 'active' | 'suspended')}
                      className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-white font-bold focus:outline-none focus:border-amber-500"
                    >
                      <option value="active">Active (सक्रिय)</option>
                      <option value="suspended">Suspended (निलंबित)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                  >
                    रद्द करें (Cancel)
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20"
                  >
                    सेव करें (Save Changes)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: DIRECT USER BALANCE EDIT (एडमिन बैलेंस एडिटर) */}
        {balanceTargetUser && (
          <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
            <div className="w-full max-w-md p-5 rounded-3xl bg-[#0a0f19] border border-emerald-500/50 space-y-4 shadow-2xl flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-lg font-bold border border-emerald-500/30">
                    💰
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">यूजर बैलेंस एडिट करें (Edit Balance)</h3>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {balanceTargetUser.mobile} • @{balanceTargetUser.username} (ID: {balanceTargetUser.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBalanceTargetUser(null);
                    setBalanceSuccessToast('');
                  }}
                  className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Current Balance Banner */}
              <div className="p-3.5 rounded-2xl bg-[#060a12] border border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">वर्तमान वॉलेट बैलेंस (Current Balance)</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                    ₹{Number(balanceTargetUser.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-mono block">जमा: ₹{Number(balanceTargetUser.totalDeposit || 0).toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-slate-500 font-mono block">निकासी: ₹{Number(balanceTargetUser.totalWithdrawal || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Mode Selection Tabs */}
              <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#05080f] border border-slate-800 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setBalanceChangeMode('SET');
                  }}
                  className={`py-2 rounded-xl transition-all ${
                    balanceChangeMode === 'SET'
                      ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  सीधा सेट करें (=)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setBalanceChangeMode('ADD');
                  }}
                  className={`py-2 rounded-xl transition-all ${
                    balanceChangeMode === 'ADD'
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  जोड़ें (+)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setBalanceChangeMode('DEDUCT');
                  }}
                  className={`py-2 rounded-xl transition-all ${
                    balanceChangeMode === 'DEDUCT'
                      ? 'bg-red-500 text-white shadow-md shadow-red-500/20 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  घटाएं (-)
                </button>
              </div>

              {/* Input Form based on mode */}
              <form onSubmit={handleSaveDirectBalance} className="space-y-3 text-xs">
                {balanceChangeMode === 'SET' && (
                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5">
                      नया सटीक बैलेंस दर्ज करें (Enter Exact New Balance ₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={newBalanceInput}
                        onChange={(e) => setNewBalanceInput(e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#070b12] border border-emerald-500/50 text-emerald-400 text-lg font-mono font-black focus:outline-none focus:border-emerald-400"
                        required
                        autoFocus
                      />
                    </div>
                    {/* Quick Presets */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[0, 100, 500, 1000, 2500, 5000, 10000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setNewBalanceInput(String(preset));
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] font-mono font-bold border border-slate-700/60"
                        >
                          ₹{preset.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {balanceChangeMode === 'ADD' && (
                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5">
                      जोड़ने के लिए राशि दर्ज करें (Amount to ADD ₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 font-bold text-sm">+₹</span>
                      <input
                        type="number"
                        step="any"
                        min="1"
                        value={balanceDeltaAmount}
                        onChange={(e) => setBalanceDeltaAmount(e.target.value)}
                        placeholder="जैसे 500"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#070b12] border border-blue-500/50 text-blue-300 text-lg font-mono font-black focus:outline-none focus:border-blue-400"
                        required
                        autoFocus
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[100, 200, 500, 1000, 2000, 5000].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setBalanceDeltaAmount(String(p));
                          }}
                          className="px-2 py-1 rounded-lg bg-blue-950/60 hover:bg-blue-900 text-blue-300 text-[11px] font-mono font-bold border border-blue-500/30"
                        >
                          +₹{p}
                        </button>
                      ))}
                    </div>
                    {balanceDeltaAmount && !isNaN(parseFloat(balanceDeltaAmount)) && (
                      <p className="text-[11px] text-blue-400 mt-1 font-mono">
                        अपडेट के बाद बैलेंस: ₹{(Number(balanceTargetUser.balance || 0) + parseFloat(balanceDeltaAmount)).toFixed(2)}
                      </p>
                    )}
                  </div>
                )}

                {balanceChangeMode === 'DEDUCT' && (
                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5">
                      घटाने के लिए राशि दर्ज करें (Amount to DEDUCT ₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-red-400 font-bold text-sm">-₹</span>
                      <input
                        type="number"
                        step="any"
                        min="1"
                        value={balanceDeltaAmount}
                        onChange={(e) => setBalanceDeltaAmount(e.target.value)}
                        placeholder="जैसे 200"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#070b12] border border-red-500/50 text-red-300 text-lg font-mono font-black focus:outline-none focus:border-red-400"
                        required
                        autoFocus
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[100, 200, 500, 1000, 2000, 5000].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setBalanceDeltaAmount(String(p));
                          }}
                          className="px-2 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 text-[11px] font-mono font-bold border border-red-500/30"
                        >
                          -₹{p}
                        </button>
                      ))}
                    </div>
                    {balanceDeltaAmount && !isNaN(parseFloat(balanceDeltaAmount)) && (
                      <p className="text-[11px] text-red-400 mt-1 font-mono">
                        अपडेट के बाद बैलेंस: ₹{Math.max(0, +(Number(balanceTargetUser.balance || 0) - parseFloat(balanceDeltaAmount)).toFixed(2))}
                      </p>
                    )}
                  </div>
                )}

                {/* Reason Note */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold text-[11px]">
                    कारण / विवरण (Reason Note)
                  </label>
                  <input
                    type="text"
                    value={balanceEditReason}
                    onChange={(e) => setBalanceEditReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#070b12] border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {balanceSuccessToast && (
                  <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                    <CheckCircle size={15} />
                    <span>{balanceSuccessToast}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBalanceTargetUser(null);
                      setBalanceSuccessToast('');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
                  >
                    रद्द करें (Cancel)
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingBalance}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle size={14} />
                    <span>{isSavingBalance ? 'सेव हो रहा है...' : 'बैलेंस सेव करें (Save)'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
