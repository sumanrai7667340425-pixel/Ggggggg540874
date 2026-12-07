import {
  User,
  Order,
  DepositRequest,
  WithdrawalRequest,
  BankDetails,
  AppNotification,
  PlatformConfig,
  OrderPlatform,
  Referral,
  VisitorRecord,
} from '../types';

export const ADMIN_PASSWORD = '766734';
export const TELEGRAM_SUPPORT_URL = 'https://t.me/+wd6As_DpBWxmNmU1';

const STORAGE_KEYS = {
  CURRENT_USER: 'watchpay_current_user_v2',
  USERS: 'watchpay_users_registry_v2',
  ORDERS: 'watchpay_live_orders_v5',
  DEPOSITS: 'watchpay_deposits_v2',
  WITHDRAWALS: 'watchpay_withdrawals_v2',
  BANK_DETAILS: 'watchpay_banks_v2',
  NOTIFICATIONS: 'watchpay_notifications_v2',
  REFERRALS: 'watchpay_referrals_v2',
  CONFIG: 'watchpay_config_v2',
  VISITORS: 'watchpay_visitors_v2',
};

export const DEFAULT_CONFIG: PlatformConfig = {
  cashbackRate: 5.9, // 5.9% cashback
  inviteRewardAmount: 200, // ₹200 reward per friend
  inviteOrdersRequired: 5, // Friend must complete 5 orders
  depositUpiId: 'watchpay.official@axl',
  depositUpiName: 'WatchPay Merchant Services',
  usdtTrc20Address: 'TX7nKm9j2kLs4m8Np6Pq2RtVwXyZ1AbCdE',
  usdtRateInr: 112,
  isAutoSoldOutActive: true,
  soldOutIntervalSeconds: 3.5,
  telegramSupportUrl: TELEGRAM_SUPPORT_URL,
  adminPassword: ADMIN_PASSWORD,
};

// 31 Specific Live Orders requested by User with 5.9% cashback bonus
export const USER_REQUESTED_ORDERS: Array<{ amount: number; platform: OrderPlatform }> = [
  { amount: 119, platform: '1WIN' },
  { amount: 587, platform: 'PARIMATCH' },
  { amount: 987, platform: 'STAKE' },
  { amount: 954, platform: '1WIN' },
  { amount: 1207, platform: '1XBET' },
  { amount: 1907, platform: 'BC.GAME' },
  { amount: 2987, platform: 'DAFABET' },
  { amount: 3500, platform: 'MELBET' },
  { amount: 3599, platform: 'BETWAY' },
  { amount: 3998, platform: '4RABET' },
  { amount: 4598, platform: 'MOSTBET' },
  { amount: 4876, platform: 'STAKE' },
  { amount: 5999, platform: '1WIN' },
  { amount: 5987, platform: 'PARIMATCH' },
  { amount: 5688, platform: 'BC.GAME' },
  { amount: 5433, platform: '1XBET' },
  { amount: 6789, platform: 'DAFABET' },
  { amount: 6543, platform: 'MELBET' },
  { amount: 7323, platform: 'BETWAY' },
  { amount: 7906, platform: '4RABET' },
  { amount: 8096, platform: 'MOSTBET' },
  { amount: 8999, platform: 'STAKE' },
  { amount: 9876, platform: '1WIN' },
  { amount: 9985, platform: 'PARIMATCH' },
  { amount: 10876, platform: 'BC.GAME' },
  { amount: 12876, platform: '1XBET' },
  { amount: 14665, platform: 'DAFABET' },
  { amount: 15908, platform: 'MELBET' },
  { amount: 16986, platform: 'BETWAY' },
  { amount: 17997, platform: '4RABET' },
  { amount: 18086, platform: 'STAKE' },
];

// USER REQUIREMENT:
// 10000 se upar order me 8% guaranteed bonus
// 5000 se upar order me 7% guaranteed bonus
// 5000 ke niche order par 5.9% guaranteed bonus
export function getBonusPercentage(amount: number): number {
  if (amount >= 10000) return 8;
  if (amount >= 5000) return 7;
  return 5.9;
}

export function calculateGuaranteedBonus(amount: number): number {
  const percent = getBonusPercentage(amount);
  return Math.round((amount * percent) / 100);
}

// Backwards compatibility
export function calculate59Bonus(amount: number): number {
  return calculateGuaranteedBonus(amount);
}

function generateSeedOrders(): Order[] {
  const now = Date.now();
  return USER_REQUESTED_ORDERS.map((item, index) => {
    const percent = getBonusPercentage(item.amount);
    return {
      id: `ord_${index + 1001}`,
      orderNumber: `${Math.floor(100000 + Math.random() * 900000)}`,
      amount: item.amount,
      bonus: calculateGuaranteedBonus(item.amount),
      cashbackPercent: percent,
      platform: item.platform,
      status: 'AVAILABLE',
      createdAt: new Date(now - index * 30000).toISOString(),
    };
  });
}

function generateSeedUsers(): User[] {
  const primaryUser: User = {
    id: '237645',
    username: 'pay_master_76',
    mobile: '7667340425',
    password: 'password123',
    referralCode: '237645',
    balance: 0.0, // Matches video balance ₹0.00
    totalDeposit: 5680.0,
    totalWithdrawal: 6071.0,
    totalCommission: 255.6,
    totalOrdersClaimed: 14,
    registeredAt: '2026-10-10 11:15:30',
    status: 'active',
    browserInfo: 'Chrome / Android Mobile',
    device: 'Redmi / Xiaomi Handset',
    ipAddress: '152.58.41.89',
  };

  const seedOthers: User[] = [
    {
      id: '237646',
      username: 'vikram_singh',
      mobile: '9823418290',
      referralCode: '237646',
      referredBy: '237645',
      balance: 1450.0,
      totalDeposit: 12000.0,
      totalWithdrawal: 14200.0,
      totalCommission: 712.5,
      totalOrdersClaimed: 5, // Reached 5 orders!
      registeredAt: '2026-10-11 09:12:00',
      status: 'active',
      browserInfo: 'Chrome / Windows 11',
      device: 'Desktop PC',
      ipAddress: '49.36.12.102',
    },
    {
      id: '237647',
      username: 'rahul_sharma99',
      mobile: '9123847291',
      referralCode: '237647',
      referredBy: '237645',
      balance: 320.0,
      totalDeposit: 4000.0,
      totalWithdrawal: 3800.0,
      totalCommission: 189.4,
      totalOrdersClaimed: 3, // In progress: 3/5 orders
      registeredAt: '2026-10-12 14:40:22',
      status: 'active',
      browserInfo: 'Safari / iPhone 15 Pro',
      device: 'iOS Device',
      ipAddress: '103.21.124.66',
    },
    {
      id: '237648',
      username: 'amit_kumar_p',
      mobile: '9938210382',
      referralCode: '237648',
      balance: 2840.0,
      totalDeposit: 25000.0,
      totalWithdrawal: 27500.0,
      totalCommission: 1475.0,
      totalOrdersClaimed: 42,
      registeredAt: '2026-10-12 18:22:15',
      status: 'active',
      browserInfo: 'Samsung Browser / Android',
      device: 'Samsung Galaxy S23',
      ipAddress: '157.34.88.19',
    },
  ];

  return [primaryUser, ...seedOthers];
}

function generateSeedReferrals(): Referral[] {
  return [
    {
      id: 'ref_101',
      inviterId: '237645',
      inviterMobile: '7667340425',
      refereeId: '237646',
      refereeMobile: '9823418290',
      refereeUsername: 'vikram_singh',
      ordersCompleted: 5,
      targetOrders: 5,
      rewardAmount: 200,
      status: 'PENDING_APPROVAL', // Waiting for Admin to approve ₹200 credit!
      createdAt: '2026-10-11 09:15:00',
    },
    {
      id: 'ref_102',
      inviterId: '237645',
      inviterMobile: '7667340425',
      refereeId: '237647',
      refereeMobile: '9123847291',
      refereeUsername: 'rahul_sharma99',
      ordersCompleted: 3,
      targetOrders: 5,
      rewardAmount: 200,
      status: 'IN_PROGRESS', // 3/5 orders completed
      createdAt: '2026-10-12 14:45:00',
    },
  ];
}

class AppStorage {
  private inMemoryDeposits: DepositRequest[] = [];
  private inMemoryWithdrawals: WithdrawalRequest[] = [];
  private inMemoryReferrals: Referral[] = [];
  private inFlightDepositReviews = new Set<string>();

  // Config
  getConfig(): PlatformConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (data) return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    } catch {
      // fallback
    }
    return DEFAULT_CONFIG;
  }

  saveConfig(config: Partial<PlatformConfig>) {
    const current = this.getConfig();
    const updated = { ...current, ...config };
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(updated));
    return updated;
  }

  getAdminPassword(): string {
    const cfg = this.getConfig();
    return (cfg.adminPassword || ADMIN_PASSWORD).trim();
  }

  verifyAdminPassword(input: string): boolean {
    const cleanInput = (input || '').trim();
    if (!cleanInput) return false;
    const currentAdminPassword = this.getAdminPassword();
    return cleanInput === currentAdminPassword || cleanInput === ADMIN_PASSWORD;
  }

  // Current User Session
  getCurrentUser(): User | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (data) {
        const parsed = JSON.parse(data);
        const users = this.getAllUsers();
        const found = users.find((u) => String(u.id) === String(parsed.id) || u.mobile === parsed.mobile);
        const current = found || parsed;
        const refs = this.getReferrals(current.id);
        current.totalInvited = Math.max(current.totalInvited || 0, refs.length);
        return current;
      }
      // Check saved mobile as backup ONLY if no pending referral registration is active
      const pendingRef = localStorage.getItem('watchpay_pending_ref');
      const savedMobile = localStorage.getItem('watchpay_saved_mobile');
      if (savedMobile && !pendingRef) {
        const cleanSaved = savedMobile.replace(/\D/g, '').slice(-10);
        const users = this.getAllUsers();
        const found = users.find((u) => (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanSaved);
        if (found) {
          const refs = this.getReferrals(found.id);
          found.totalInvited = Math.max(found.totalInvited || 0, refs.length);
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(found));
          return found;
        }
      }
    } catch {
      // fallback
    }
    return null;
  }

  setCurrentUser(user: User | null) {
    if (user) {
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        if (user.mobile) {
          localStorage.setItem('watchpay_saved_mobile', user.mobile.replace(/\D/g, '').slice(-10));
        }
      } catch {}
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        localStorage.removeItem('watchpay_saved_mobile');
      } catch {}
    }
  }

  // All Users - STRICT RULE: Never delete users from admin panel or app
  getAllUsers(): User[] {
    let list: User[] = [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
      }
    } catch {
      // fallback
    }
    if (list.length === 0) {
      list = generateSeedUsers();
      try {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
      } catch {}
    }

    // Always ensure current logged-in user is preserved in users list!
    try {
      const curData = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (curData) {
        const curUser: User = JSON.parse(curData);
        if (curUser && curUser.id && !list.some((u) => String(u.id) === String(curUser.id) || (curUser.mobile && u.mobile === curUser.mobile))) {
          list.unshift(curUser);
          try {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
          } catch {}
        }
      }
    } catch {}

    return list;
  }

  // Visitors tracking
  private inMemoryVisitors: VisitorRecord[] = [];

  getVisitors(): VisitorRecord[] {
    let list = this.inMemoryVisitors;
    if (!list || list.length === 0) {
      try {
        const data = localStorage.getItem(STORAGE_KEYS.VISITORS);
        if (data) list = JSON.parse(data);
      } catch {}
    }
    return list || [];
  }

  async trackVisitorAsync(details: {
    mobile?: string;
    url?: string;
    ref?: string;
    status?: 'LINK_CLICKED' | 'REGISTERED' | 'DEPOSITING';
  }): Promise<VisitorRecord | null> {
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Web Browser';
    let deviceName = 'Mobile Device';
    if (/Android/i.test(userAgent)) deviceName = 'Android Device';
    else if (/iPhone|iPad/i.test(userAgent)) deviceName = 'iOS Device';
    else if (/Windows/i.test(userAgent)) deviceName = 'Windows Desktop';
    else if (/Mac/i.test(userAgent)) deviceName = 'Mac Desktop';

    const cleanMobile = (details.mobile || localStorage.getItem('watchpay_saved_mobile') || '').replace(/\D/g, '').slice(-10);

    try {
      const res = await fetch('/api/visitors/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: cleanMobile,
          url: details.url || (typeof window !== 'undefined' ? window.location.href : ''),
          ref: details.ref || '',
          device: deviceName,
          browserInfo: userAgent.slice(0, 70),
          status: details.status || (cleanMobile ? 'REGISTERED' : 'LINK_CLICKED'),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.visitors && Array.isArray(data.visitors)) {
          this.inMemoryVisitors = data.visitors;
          try {
            localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(data.visitors));
          } catch {}
          return data.visitors[0] || null;
        }
      }
    } catch (e) {
      console.warn('Track visitor network warning:', e);
    }
    return null;
  }

  // Bidirectional safe sync with central server (GUARANTEES ZERO DATA LOSS FOR USERS, DEPOSITS, WITHDRAWALS)
  async syncWithServer(): Promise<boolean> {
    try {
      const localUsers = this.getAllUsers();
      const localDeps = this.getDeposits();
      const localWds = this.getWithdrawals();
      const localRefs = this.getReferrals();
      const localOrders = this.getOrders();

      // Send local state to server to prevent any data loss
      let res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          users: localUsers,
          deposits: localDeps,
          withdrawals: localWds,
          referrals: localRefs,
          orders: localOrders,
        }),
      });

      if (!res.ok) {
        // Fallback to GET
        res = await fetch('/api/sync');
      }

      if (!res.ok) return false;
      const data = await res.json();

      // 1. Safe User Merge (Never lose any user!)
      if (data.users && Array.isArray(data.users)) {
        const userMap = new Map<string, User>();
        data.users.forEach((u: User) => {
          if (!u) return;
          const key = (u.mobile || '').replace(/\D/g, '').slice(-10) || String(u.id);
          userMap.set(key, u);
          userMap.set(String(u.id), u);
        });
        localUsers.forEach((u: User) => {
          if (!u) return;
          const key = (u.mobile || '').replace(/\D/g, '').slice(-10) || String(u.id);
          if (!userMap.has(key) && !userMap.has(String(u.id))) {
            userMap.set(String(u.id), u);
          }
        });
        const mergedUsers = Array.from(new Set(userMap.values()));
        try {
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mergedUsers));
        } catch {}
      }

      // 2. Safe Deposit Merge (PERMANENT RETENTION - NEVER DELETE DEPOSIT HISTORY!)
      if (data.deposits && Array.isArray(data.deposits)) {
        const depMap = new Map<string, DepositRequest>();
        // Add server deposits first
        data.deposits.forEach((d: DepositRequest) => {
          if (d && d.id) depMap.set(d.id, d);
        });
        // Retain and union all local deposits
        localDeps.forEach((d: DepositRequest) => {
          if (d && d.id) {
            if (!depMap.has(d.id)) {
              depMap.set(d.id, d);
            } else if (d.credited && !depMap.get(d.id)!.credited) {
              depMap.set(d.id, { ...depMap.get(d.id)!, ...d });
            }
          }
        });
        const mergedDeps = Array.from(depMap.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.inMemoryDeposits = mergedDeps;
        try {
          localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(mergedDeps));
        } catch {}
      }

      // 3. Safe Withdrawal Merge (PERMANENT RETENTION - NEVER DELETE WITHDRAWAL HISTORY!)
      if (data.withdrawals && Array.isArray(data.withdrawals)) {
        const wdMap = new Map<string, WithdrawalRequest>();
        data.withdrawals.forEach((w: WithdrawalRequest) => {
          if (w && w.id) wdMap.set(w.id, w);
        });
        localWds.forEach((w: WithdrawalRequest) => {
          if (w && w.id && !wdMap.has(w.id)) {
            wdMap.set(w.id, w);
          }
        });
        const mergedWds = Array.from(wdMap.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.inMemoryWithdrawals = mergedWds;
        try {
          localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(mergedWds));
        } catch {}
      }

      // 4. Visitors Merge
      if (data.visitors && Array.isArray(data.visitors)) {
        this.inMemoryVisitors = data.visitors;
        try {
          localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(data.visitors));
        } catch {}
      }

      if (data.orders && Array.isArray(data.orders)) {
        try {
          const orderMap = new Map<string, Order>();
          data.orders.forEach((o: Order) => {
            if (o && o.id) orderMap.set(o.id, o);
          });
          localOrders.forEach((o: Order) => {
            if (o && o.id) {
              if (!orderMap.has(o.id)) {
                orderMap.set(o.id, o);
              } else if (o.status === 'PROCESSING' && orderMap.get(o.id)!.status !== 'COMPLETED') {
                orderMap.set(o.id, { ...orderMap.get(o.id)!, ...o });
              }
            }
          });
          const mergedOrders = Array.from(orderMap.values());
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(mergedOrders));
        } catch {}
      }
      if (data.referrals && Array.isArray(data.referrals)) {
        const refMap = new Map<string, Referral>();
        data.referrals.forEach((r: Referral) => {
          if (r && r.id) refMap.set(r.id, r);
        });
        localRefs.forEach((r: Referral) => {
          if (r && r.id && !refMap.has(r.id)) {
            const dup = Array.from(refMap.values()).some(
              (sr) => String(sr.inviterId) === String(r.inviterId) && sr.refereeMobile === r.refereeMobile
            );
            if (!dup) refMap.set(r.id, r);
          }
        });
        const mergedRefs = Array.from(refMap.values());
        this.inMemoryReferrals = mergedRefs;
        try {
          localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(mergedRefs));
        } catch {}
      }
      if (data.notifications && Array.isArray(data.notifications)) {
        try {
          localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data.notifications));
        } catch {}
      }
      if (data.config) {
        try {
          localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(data.config));
        } catch {}
      }

      // Sync active user balance & state without logging user out
      const current = this.getCurrentUser();
      if (current) {
        const cleanCurrentMobile = (current.mobile || '').replace(/\D/g, '').slice(-10);
        const found = data.users?.find(
          (u: User) =>
            String(u.id) === String(current.id) ||
            (cleanCurrentMobile && (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanCurrentMobile)
        );
        if (found) {
          const oldBal = current.balance;
          this.setCurrentUser(found);
          if (oldBal !== found.balance) {
            window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: found }));
          }
        }
      }
      return true;
    } catch (e) {
      console.warn('syncWithServer error:', e);
      return false;
    }
  }

  async registerUserAsync(details: {
    username: string;
    mobile: string;
    password?: string;
    referralCode?: string;
  }): Promise<{ user: User; isNew: boolean }> {
    const cleanMobile = details.mobile.replace(/\D/g, '').slice(-10);
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Web Browser';
    let deviceName = 'Mobile Device';
    if (/Android/i.test(userAgent)) deviceName = 'Android Device';
    else if (/iPhone|iPad/i.test(userAgent)) deviceName = 'iOS Device';
    else if (/Windows/i.test(userAgent)) deviceName = 'Windows Desktop';
    else if (/Mac/i.test(userAgent)) deviceName = 'Mac Desktop';

    let rawRef = (
      details.referralCode ||
      (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('ref') : '') ||
      localStorage.getItem('watchpay_pending_ref') ||
      ''
    ).trim();
    if (rawRef.includes('ref=')) {
      const m = rawRef.match(/[?&]ref=([^&#\s]+)/i);
      if (m && m[1]) rawRef = decodeURIComponent(m[1]).trim();
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: details.username,
          mobile: cleanMobile,
          password: details.password || '123456',
          referralCode: rawRef || undefined,
          browserInfo: userAgent.slice(0, 70),
          device: deviceName,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          const user: User = data.user;
          try {
            localStorage.removeItem('watchpay_pending_ref');
            if (typeof window !== 'undefined' && window.location.search.includes('ref=')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('ref');
              window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            }
          } catch {}

          // Sync referrals returned by server immediately
          if (Array.isArray(data.referrals)) {
            this.inMemoryReferrals = data.referrals;
            try {
              localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(data.referrals));
            } catch {}
          } else if (data.referral) {
            const refs = this.getReferrals();
            if (!refs.some((r) => r.id === data.referral.id)) {
              refs.unshift(data.referral);
              this.inMemoryReferrals = refs;
              try {
                localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(refs));
              } catch {}
            }
          }

          const users = this.getAllUsers();
          // Update inviter in local users list if returned
          if (data.inviter) {
            const invIdx = users.findIndex(
              (u) => String(u.id) === String(data.inviter.id) || u.mobile === data.inviter.mobile
            );
            if (invIdx !== -1) {
              users[invIdx] = { ...users[invIdx], ...data.inviter };
            } else {
              users.push(data.inviter);
            }
          }

          const existingIdx = users.findIndex((u) => String(u.id) === String(user.id) || u.mobile === user.mobile);
          if (existingIdx !== -1) {
            users[existingIdx] = user;
          } else {
            users.unshift(user);
          }
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
          this.setCurrentUser(user);
          window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
          return { user, isNew: data.isNew ?? true };
        }
      }
    } catch (e) {
      console.warn('Network registration failed, using local registration:', e);
    }

    return this.registerUser({ ...details, referralCode: rawRef || undefined });
  }

  registerUser(details: {
    username: string;
    mobile: string;
    password?: string;
    referralCode?: string;
  }): { user: User; isNew: boolean } {
    const users = this.getAllUsers();
    const cleanMobile = details.mobile.replace(/\D/g, '').slice(-10);

    let trimmedRef = (
      details.referralCode ||
      (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('ref') : '') ||
      localStorage.getItem('watchpay_pending_ref') ||
      ''
    ).trim();
    if (trimmedRef.includes('ref=')) {
      const m = trimmedRef.match(/[?&]ref=([^&#\s]+)/i);
      if (m && m[1]) trimmedRef = decodeURIComponent(m[1]).trim();
    }

    try {
      localStorage.removeItem('watchpay_pending_ref');
      if (typeof window !== 'undefined' && window.location.search.includes('ref=')) {
        const url = new URL(window.location.href);
        url.searchParams.delete('ref');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {}

    const findInviter = (refStr: string) => {
      if (!refStr) return undefined;
      const cleanRef = refStr.toLowerCase().replace(/\s+/g, '');
      const refDigits = cleanRef.replace(/\D/g, '').slice(-10);
      return users.find((u) => {
        const uMobile = (u.mobile || '').replace(/\D/g, '').slice(-10);
        if (uMobile === cleanMobile) return false;
        return (
          (u.referralCode && String(u.referralCode).toLowerCase() === cleanRef) ||
          (u.id && String(u.id).toLowerCase() === cleanRef) ||
          (refDigits.length === 10 && uMobile === refDigits) ||
          (u.username && u.username.toLowerCase() === cleanRef)
        );
      });
    };

    const existingIndex = users.findIndex((u) => u.mobile === cleanMobile);
    if (existingIndex >= 0) {
      const existing = users[existingIndex];
      if (trimmedRef) {
        const inviter = findInviter(trimmedRef);
        if (inviter) {
          const allRefs = this.getReferrals();
          const alreadyReferred = allRefs.some(
            (r) => String(r.inviterId) === String(inviter.id) && r.refereeMobile === cleanMobile
          );
          if (!alreadyReferred) {
            inviter.totalInvited = (inviter.totalInvited || 0) + 1;
            this.addReferral({
              inviterId: inviter.id,
              inviterMobile: inviter.mobile,
              refereeId: existing.id,
              refereeMobile: existing.mobile,
              refereeUsername: existing.username,
            });
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
          }
        }
      }
      this.setCurrentUser(existing);
      window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
      return { user: existing, isNew: false };
    }

    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown Browser';
    let deviceName = 'Mobile Device';
    if (/Android/i.test(userAgent)) deviceName = 'Android Device';
    else if (/iPhone|iPad/i.test(userAgent)) deviceName = 'iOS Device';
    else if (/Windows/i.test(userAgent)) deviceName = 'Windows Desktop';
    else if (/Mac/i.test(userAgent)) deviceName = 'Mac Desktop';

    const userId = `${Math.floor(200000 + Math.random() * 800000)}`;

    const newUser: User = {
      id: userId,
      username: details.username.trim() || `User_${cleanMobile.slice(-4)}`,
      mobile: cleanMobile,
      password: details.password || '123456',
      referralCode: userId,
      referredBy: trimmedRef || undefined,
      balance: 0.0,
      totalDeposit: 0,
      totalWithdrawal: 0,
      totalCommission: 0,
      totalOrdersClaimed: 0,
      totalInvited: 0,
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'active',
      browserInfo: userAgent.slice(0, 70),
      device: deviceName,
      ipAddress: '152.58.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255),
    };

    // If registered via referral code, record referral link!
    if (trimmedRef) {
      const inviter = findInviter(trimmedRef);
      if (inviter) {
        newUser.referredBy = inviter.referralCode || inviter.id;
        inviter.totalInvited = (inviter.totalInvited || 0) + 1;
        this.addReferral({
          inviterId: inviter.id,
          inviterMobile: inviter.mobile,
          refereeId: newUser.id,
          refereeMobile: newUser.mobile,
          refereeUsername: newUser.username,
        });

        this.addNotification({
          userId: inviter.id,
          title: '🤝 New Friend Joined!',
          message: `Your friend (${newUser.mobile}) joined using your invite link. When they complete 5 orders, you will receive ₹200!`,
          type: 'INVITE',
        });
      }
    }

    users.unshift(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(newUser);
    window.dispatchEvent(new CustomEvent('watchpay_data_updated'));

    // Always push to central server in background
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: newUser.username,
        mobile: newUser.mobile,
        password: newUser.password,
        referralCode: trimmedRef || undefined,
        browserInfo: newUser.browserInfo,
        device: newUser.device,
        ipAddress: newUser.ipAddress,
      }),
    }).catch((e) => console.warn('Background registration sync:', e));

    // Welcome Notification
    this.addNotification({
      userId: newUser.id,
      title: '🎉 Welcome to WATCHPAY!',
      message: 'Account created successfully. Claim live payout orders and earn up to 8% guaranteed bonus!',
      type: 'SYSTEM',
    });

    return { user: newUser, isNew: true };
  }

  async updateUserAsync(userId: string, updates: Partial<User>): Promise<User | null> {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          const users = this.getAllUsers();
          const cleanMobile = data.user.mobile ? data.user.mobile.replace(/\D/g, '').slice(-10) : '';
          const idx = users.findIndex(
            (u) => String(u.id) === String(userId) || (cleanMobile && (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanMobile)
          );
          if (idx !== -1) {
            users[idx] = data.user;
          } else {
            users.unshift(data.user);
          }
          try {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
          } catch {}

          const current = this.getCurrentUser();
          if (current && (String(current.id) === String(userId) || (cleanMobile && (current.mobile || '').replace(/\D/g, '').slice(-10) === cleanMobile))) {
            this.setCurrentUser(data.user);
            window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: data.user }));
          }
          window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
          return data.user;
        }
      }
    } catch (e) {
      console.warn('Network updateUserAsync failed, fallback to local:', e);
    }
    return this.updateUser(userId, updates);
  }

  updateUser(userId: string, updates: Partial<User>): User | null {
    const users = this.getAllUsers();
    const cleanId = String(userId).replace(/\D/g, '').slice(-10);
    const idx = users.findIndex(
      (u) => String(u.id) === String(userId) || (u.mobile && u.mobile.replace(/\D/g, '').slice(-10) === cleanId)
    );
    if (idx === -1) return null;

    users[idx] = { ...users[idx], ...updates };
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch {}

    // Sync to server
    fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).catch((e) => console.warn('Sync updateUser failed:', e));

    const current = this.getCurrentUser();
    if (current && (String(current.id) === String(userId) || (current.mobile && current.mobile.replace(/\D/g, '').slice(-10) === cleanId))) {
      this.setCurrentUser(users[idx]);
    }
    return users[idx];
  }

  adjustUserBalance(userId: string, amountDelta: number, reason: string): User | null {
    const users = this.getAllUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;

    const current = users[idx];
    const newBalance = Math.max(0, +(current.balance + amountDelta).toFixed(2));
    const isCredit = amountDelta > 0;

    users[idx] = {
      ...current,
      balance: newBalance,
      totalCommission: isCredit && (reason.includes('cashback') || reason.includes('Referral'))
        ? +(current.totalCommission + amountDelta).toFixed(2)
        : current.totalCommission,
    };

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Sync to server
    fetch(`/api/users/${userId}/balance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountDelta, reason }),
    }).catch((e) => console.warn('Sync adjustUserBalance failed:', e));

    if (this.getCurrentUser()?.id === userId) {
      this.setCurrentUser(users[idx]);
    }

    this.addNotification({
      userId,
      title: isCredit ? `₹${Math.abs(amountDelta).toFixed(2)} Credited` : `₹${Math.abs(amountDelta).toFixed(2)} Debited`,
      message: `${reason}. Updated wallet balance: ₹${newBalance.toFixed(2)}`,
      type: isCredit ? 'BONUS' : 'SYSTEM',
    });

    return users[idx];
  }

  // Referrals & Invite System
  getReferrals(inviterId?: string): Referral[] {
    let list = this.inMemoryReferrals;
    if (!list || list.length === 0) {
      try {
        const data = localStorage.getItem(STORAGE_KEYS.REFERRALS);
        if (data) list = JSON.parse(data);
      } catch {
        // fallback
      }
    }
    if (!list || list.length === 0) {
      const seed = generateSeedReferrals();
      list = seed;
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(seed));
    }
    this.inMemoryReferrals = list;
    if (inviterId) {
      return list.filter((r) => String(r.inviterId) === String(inviterId));
    }
    return list;
  }

  addReferral(data: {
    inviterId: string;
    inviterMobile: string;
    refereeId: string;
    refereeMobile: string;
    refereeUsername: string;
  }): Referral {
    const list = this.getReferrals();
    const newRef: Referral = {
      id: `ref_${Date.now()}`,
      inviterId: data.inviterId,
      inviterMobile: data.inviterMobile,
      refereeId: data.refereeId,
      refereeMobile: data.refereeMobile,
      refereeUsername: data.refereeUsername,
      ordersCompleted: 0,
      targetOrders: 5,
      rewardAmount: 200,
      status: 'IN_PROGRESS',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    list.unshift(newRef);
    this.inMemoryReferrals = list;
    localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));
    return newRef;
  }

  // When a user completes an order, track referral progress
  trackOrderCompletedForReferral(refereeId: string) {
    const list = this.getReferrals();
    let updated = false;

    list.forEach((r) => {
      if (r.refereeId === refereeId && r.status === 'IN_PROGRESS') {
        r.ordersCompleted = Math.min(5, r.ordersCompleted + 1);
        if (r.ordersCompleted >= 5) {
          r.status = 'PENDING_APPROVAL';
          this.addNotification({
            userId: r.inviterId,
            title: '🎉 Friend Completed 5 Orders!',
            message: `Your friend (${r.refereeMobile}) completed 5 orders! ₹200 invite reward has been submitted for Admin approval.`,
            type: 'INVITE',
          });
        }
        updated = true;
      }
    });

    if (updated) {
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));
    }
  }

  // Admin approves ₹200 invite reward to inviter's wallet!
  approveReferralReward(referralId: string): Referral | null {
    const list = this.getReferrals();
    const idx = list.findIndex((r) => r.id === referralId);
    if (idx === -1) return null;

    const ref = list[idx];
    if (ref.status === 'APPROVED') return ref; // Prevent duplicate credit!
    ref.status = 'APPROVED';
    ref.approvedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
    localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));

    // Sync to server (Server credits inviter.balance exactly once)
    fetch(`/api/referrals/${referralId}/approve`, {
      method: 'POST',
    }).catch((e) => console.warn('Sync approveReferral failed:', e));

    // Update inviter balance locally without duplicate server call
    const users = this.getAllUsers();
    const invIdx = users.findIndex((u) => u.id === ref.inviterId);
    if (invIdx !== -1) {
      users[invIdx].balance = +(Number(users[invIdx].balance || 0) + ref.rewardAmount).toFixed(2);
      users[invIdx].totalCommission = +(Number(users[invIdx].totalCommission || 0) + ref.rewardAmount).toFixed(2);
      try {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      } catch {}
      const cur = this.getCurrentUser();
      if (cur && cur.id === ref.inviterId) {
        this.setCurrentUser(users[invIdx]);
        window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: users[invIdx] }));
      }
    }

    this.addNotification({
      userId: ref.inviterId,
      title: '🎉 ₹200 Invite Reward Credited!',
      message: `Your friend (${ref.refereeMobile}) completed 5 orders! ₹200 credited to your wallet.`,
      type: 'INVITE',
    });

    return ref;
  }

  rejectReferralReward(referralId: string, note?: string): Referral | null {
    const list = this.getReferrals();
    const idx = list.findIndex((r) => r.id === referralId);
    if (idx === -1) return null;

    const ref = list[idx];
    ref.status = 'REJECTED';
    ref.note = note || 'Rejected by Admin';
    localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));

    // Sync to server
    fetch(`/api/referrals/${referralId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: ref.note }),
    }).catch((e) => console.warn('Sync rejectReferral failed:', e));

    this.addNotification({
      userId: ref.inviterId,
      title: 'Invite Reward Rejected',
      message: `Invite reward for friend (${ref.refereeMobile}) was rejected: ${ref.note}`,
      type: 'INVITE',
    });

    return ref;
  }

  // Orders
  getOrders(): Order[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (data) {
        const parsed: Order[] = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure ₹119 order is always present at top
          if (!parsed.some((o) => o.amount === 119)) {
            parsed.unshift({
              id: 'ord_119',
              orderNumber: `${Math.floor(100000 + Math.random() * 900000)}`,
              amount: 119,
              bonus: calculateGuaranteedBonus(119),
              cashbackPercent: getBonusPercentage(119),
              platform: '1WIN',
              status: 'AVAILABLE',
              createdAt: new Date().toISOString(),
            });
            try {
              localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(parsed));
            } catch {}
          }
          // Re-calculate bonuses strictly per user tiers: >=10000 -> 8%, >=5000 -> 7%, <5000 -> 5.9%
          return parsed.map((o) => {
            const amount = o.amount === 4999 ? 5999 : o.amount;
            const percent = getBonusPercentage(amount);
            return {
              ...o,
              amount,
              bonus: calculateGuaranteedBonus(amount),
              cashbackPercent: percent,
            };
          });
        }
      }
    } catch {
      // fallback
    }
    const seed = generateSeedOrders();
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(seed));
    return seed;
  }

  saveOrders(orders: Order[]) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }

  // Automatic Order Claiming when "PAY ORDER" is clicked -> immediately places in PENDING status
  claimOrderAsPending(order: Order, user: User): Order {
    const orders = this.getOrders();
    const cleanMobile = (user.mobile || '').replace(/\D/g, '').slice(-10);
    const totalReturn = +(Number(order.amount || 0) + Number(order.bonus || 0)).toFixed(2);
    const existingIdx = orders.findIndex(
      (o) => o.id === order.id || (o.orderNumber && o.orderNumber === order.orderNumber)
    );

    const claimedOrder: Order = {
      ...order,
      status: 'PROCESSING',
      claimedBy: user.username,
      claimedByPhone: cleanMobile,
      userId: user.id,
      claimedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      transactionId: `PAY-${Date.now().toString().slice(-8)}`,
    };

    if (existingIdx !== -1) {
      orders[existingIdx] = { ...orders[existingIdx], ...claimedOrder };
    } else {
      orders.unshift(claimedOrder);
    }
    this.saveOrders(orders);

    // Register deposit review entry in central server & storage so admin sees it under DEPOSITS & ORDERS
    this.submitDeposit({
      userId: user.id,
      username: user.username,
      mobile: cleanMobile,
      amount: totalReturn,
      method: 'PAY_GATEWAY',
      utr: `Order #${claimedOrder.orderNumber} Payout Pending`,
      orderId: claimedOrder.id,
      orderNumber: claimedOrder.orderNumber,
    });

    // Send to server
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(claimedOrder),
    }).catch((e) => console.warn('Sync claimOrder failed:', e));

    // Send push notification about order being pending
    this.addNotification({
      userId: user.id,
      title: `Order #${claimedOrder.orderNumber} Pending ⏳`,
      message: `Order #${claimedOrder.orderNumber} (₹${claimedOrder.amount} + ₹${claimedOrder.bonus} Bonus) pending orders me add ho gaya hai. Payment karke screenshot upload karein.`,
      type: 'ORDER',
    });

    window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
    return claimedOrder;
  }

  updateOrder(orderId: string, updates: Partial<Order>): Order | null {
    const orders = this.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    let targetOrder: Order;
    if (idx === -1) {
      targetOrder = {
        id: orderId,
        orderNumber: `${Math.floor(100000 + Math.random() * 900000)}`,
        amount: 119,
        bonus: 7,
        cashbackPercent: 5.9,
        platform: '1WIN',
        status: 'PROCESSING',
        createdAt: new Date().toISOString(),
        ...updates,
      };
      orders.unshift(targetOrder);
    } else {
      orders[idx] = { ...orders[idx], ...updates };
      targetOrder = orders[idx];
    }
    this.saveOrders(orders);

    // Sync to server
    fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).catch((e) => console.warn('Sync updateOrder failed:', e));

    window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
    return targetOrder;
  }

  submitOrderScreenshot(
    orderId: string,
    screenshotUrl: string,
    transactionId?: string
  ): { success: boolean; order?: Order } {
    const orders = this.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return { success: false };

    const order = orders[idx];
    const totalAmount = +(Number(order.amount || 0) + Number(order.bonus || 0)).toFixed(2);
    const user = this.getCurrentUser();

    const updates: Partial<Order> = {
      screenshotUrl,
      ...(transactionId ? { transactionId } : {}),
    };

    orders[idx] = { ...orders[idx], ...updates };
    this.saveOrders(orders);

    // Sync order update to server
    fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).catch((e) => console.warn('Sync order screenshot failed:', e));

    // Also register/update deposit review item so Admin sees it in Deposits queue
    this.submitDeposit({
      userId: user?.id || order.claimedByPhone || '',
      username: user?.username || order.claimedBy || 'User',
      mobile: user?.mobile || order.claimedByPhone || '',
      amount: totalAmount,
      method: 'PAY_GATEWAY',
      utr: transactionId || `Order #${order.orderNumber} Payout Proof`,
      screenshotUrl,
      orderId: order.id,
      orderNumber: order.orderNumber,
    });

    this.addNotification({
      userId: user?.id || order.claimedByPhone || '',
      title: 'स्क्रीनशॉट सबमिट हो गया! 📸',
      message: `Order #${order.orderNumber} का स्क्रीनशॉट सफलतापूर्वक एडमिन पैनल में भेज दिया गया है। सत्यापन के बाद वॉलेट में ₹${totalAmount} क्रेडिट होगा।`,
      type: 'ORDER',
    });

    return { success: true, order: orders[idx] };
  }

  addOrder(order: Omit<Order, 'id' | 'createdAt'>): Order {
    const orders = this.getOrders();
    const percent = getBonusPercentage(order.amount);
    const newOrder: Order = {
      ...order,
      bonus: order.bonus || calculateGuaranteedBonus(order.amount),
      cashbackPercent: percent,
      id: `ord_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);
    this.saveOrders(orders);

    // Sync to server
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch((e) => console.warn('Sync addOrder failed:', e));

    return newOrder;
  }

  // Deposits - Strictly isolated per user ID or Mobile (Permanent retention)
  getDeposits(userId?: string, mobile?: string): DepositRequest[] {
    let list = this.inMemoryDeposits;
    if (!list || list.length === 0) {
      try {
        const data = localStorage.getItem(STORAGE_KEYS.DEPOSITS);
        if (data) list = JSON.parse(data);
      } catch {
        // fallback
      }
    }
    if (!list) list = [];
    if (userId || mobile) {
      const cleanM = (mobile || '').replace(/\D/g, '').slice(-10);
      const cleanU = (userId || '').trim();
      return list.filter((d) => {
        if (!d) return false;
        if (cleanU && String(d.userId) === cleanU) return true;
        const dMobile = (d.mobile || '').replace(/\D/g, '').slice(-10);
        if (cleanM && dMobile === cleanM) return true;
        if (cleanU && dMobile === cleanU) return true;
        return false;
      });
    }
    return list;
  }

  submitDeposit(deposit: Omit<DepositRequest, 'id' | 'status' | 'createdAt'>): DepositRequest {
    const list = this.getDeposits();
    const newDep: DepositRequest = {
      ...deposit,
      id: `dep_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      status: 'PENDING',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    list.unshift(newDep);
    this.inMemoryDeposits = list;
    try {
      localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(list));
    } catch {
      // quota safeguard
    }

    // Push to central server so Admin on ANY device/web sees it with screenshot!
    fetch('/api/deposits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDep),
    }).catch((e) => console.warn('Failed to sync deposit to server:', e));

    this.addNotification({
      userId: deposit.userId,
      title: 'Deposit Submitted',
      message: `Deposit request of ₹${deposit.amount.toLocaleString('en-IN')} (UTR: ${deposit.utr}) is under review by admin.`,
      type: 'DEPOSIT',
    });

    return newDep;
  }

  async reviewDepositAsync(depositId: string, status: 'APPROVED' | 'REJECTED', note?: string): Promise<DepositRequest | null> {
    if (this.inFlightDepositReviews.has(depositId)) {
      console.warn(`[STORAGE] Review for deposit ${depositId} is already in-flight.`);
      return this.getDeposits().find((d) => d.id === depositId) || null;
    }
    this.inFlightDepositReviews.add(depositId);

    try {
      let serverUser: User | null = null;
      let serverDep: DepositRequest | null = null;

      try {
        const res = await fetch(`/api/deposits/${depositId}/review`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, note }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.deposit) serverDep = data.deposit;
          if (data.user) serverUser = data.user;
        }
      } catch (e) {
        console.warn('Network reviewDepositAsync error, applying local review:', e);
      }

      // Update in-memory deposit state
      const list = this.getDeposits();
      const idx = list.findIndex((d) => d.id === depositId);
      let targetDep: DepositRequest | null = serverDep;

      if (idx !== -1) {
        // If already approved locally and we are approving again, NEVER re-credit
        if (status === 'APPROVED' && (list[idx].status === 'APPROVED' || list[idx].credited)) {
          if (serverUser) {
            const users = this.getAllUsers();
            const uIdx = users.findIndex((u) => String(u.id) === String(serverUser!.id));
            if (uIdx !== -1) {
              users[uIdx] = { ...users[uIdx], ...serverUser };
              localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
            }
          }
          return list[idx];
        }

        list[idx].status = status;
        list[idx].reviewedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
        list[idx].reviewNote = note || (status === 'APPROVED' ? 'Approved by Admin' : 'Rejected by Admin');
        if (serverDep) {
          list[idx] = { ...list[idx], ...serverDep };
        }
        targetDep = list[idx];
        this.inMemoryDeposits = list;
        try {
          localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(list));
        } catch {}
      }

      if (status === 'APPROVED') {
        const users = this.getAllUsers();
        const depAmt = targetDep ? Number(targetDep.amount) || 0 : 0;
        const cleanDepMobile = targetDep?.mobile ? targetDep.mobile.replace(/\D/g, '').slice(-10) : '';
        const targetUserId = targetDep?.userId;

        const uIdx = users.findIndex(
          (u) =>
            (targetUserId && String(u.id) === String(targetUserId)) ||
            (cleanDepMobile && (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanDepMobile)
        );

        if (uIdx !== -1) {
          if (serverUser) {
            // Use authoritative server user balance (NEVER add twice!)
            users[uIdx] = { ...users[uIdx], ...serverUser };
          } else if (!targetDep?.credited) {
            // Offline fallback only: credit depAmt exactly once
            if (targetDep) targetDep.credited = true;
            users[uIdx].balance = +(Number(users[uIdx].balance || 0) + depAmt).toFixed(2);
            users[uIdx].totalDeposit = +(Number(users[uIdx].totalDeposit || 0) + depAmt).toFixed(2);
          }
          if (targetDep) targetDep.credited = true;

          try {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
          } catch {}

          const cur = this.getCurrentUser();
          if (cur && (String(cur.id) === String(users[uIdx].id) || (cur.mobile && cur.mobile === users[uIdx].mobile))) {
            this.setCurrentUser(users[uIdx]);
            window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: users[uIdx] }));
          }
        }

        // If this deposit was linked to an order payment claim, mark order completed
        if (targetDep?.orderId) {
          this.updateOrder(targetDep.orderId, {
            status: 'COMPLETED',
            claimedAt: new Date().toISOString(),
          });
          if (targetDep.userId) {
            this.trackOrderCompletedForReferral(targetDep.userId);
          }
        }
      } else if (status === 'REJECTED' && targetDep?.orderId) {
        this.updateOrder(targetDep.orderId, {
          status: 'AVAILABLE',
        });
      }

      if (targetDep) {
        this.addNotification({
          userId: targetDep.userId,
          title: status === 'APPROVED' ? 'Deposit Approved! ✅' : 'Deposit Rejected ❌',
          message: status === 'APPROVED'
            ? `₹${targetDep.amount.toLocaleString('en-IN')} credited to your wallet.`
            : `Deposit of ₹${targetDep.amount.toLocaleString('en-IN')} was rejected. Reason: ${targetDep.reviewNote}`,
          type: 'DEPOSIT',
        });
      }

      window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
      return targetDep;
    } finally {
      this.inFlightDepositReviews.delete(depositId);
    }
  }

  reviewDeposit(depositId: string, status: 'APPROVED' | 'REJECTED', note?: string): DepositRequest | null {
    // Forward directly to reviewDepositAsync to guarantee single authoritative processing
    this.reviewDepositAsync(depositId, status, note).catch((e) => console.warn(e));
    const list = this.getDeposits();
    return list.find((d) => d.id === depositId) || null;
  }

  // Withdrawals - Strictly isolated per user ID
  getWithdrawals(userId?: string): WithdrawalRequest[] {
    let list = this.inMemoryWithdrawals;
    if (!list || list.length === 0) {
      try {
        const data = localStorage.getItem(STORAGE_KEYS.WITHDRAWALS);
        if (data) list = JSON.parse(data);
      } catch {
        // fallback
      }
    }
    if (!list) list = [];
    if (userId) return list.filter((w) => w.userId === userId);
    return list;
  }

  submitWithdrawal(req: Omit<WithdrawalRequest, 'id' | 'status' | 'createdAt'>): { success: boolean; request?: WithdrawalRequest; error?: string; user?: User } {
    const users = this.getAllUsers();
    const cleanMobile = (req.mobile || '').replace(/\D/g, '').slice(-10);
    const idx = users.findIndex(
      (u) =>
        String(u.id) === String(req.userId) ||
        (cleanMobile && (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanMobile)
    );
    if (idx === -1) return { success: false, error: 'User not found' };

    const user = users[idx];
    if (req.amount < 100) {
      return { success: false, error: 'न्यूनतम निकासी राशि ₹100 है। (Minimum withdrawal is ₹100)' };
    }
    if (Number(user.balance || 0) < req.amount) {
      return { success: false, error: `अपर्याप्त बैलेंस। उपलब्ध: ₹${Number(user.balance || 0).toFixed(2)}` };
    }

    // Deduct user balance locally immediately (EXACTLY ONCE for this withdrawal request)
    users[idx].balance = Math.max(0, +(Number(users[idx].balance || 0) - req.amount).toFixed(2));
    const updatedUser = users[idx];
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch {}
    this.setCurrentUser(updatedUser);

    const list = this.getWithdrawals();
    const newWithdrawal: WithdrawalRequest = {
      ...req,
      id: `wd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      status: 'PENDING',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    list.unshift(newWithdrawal);
    this.inMemoryWithdrawals = list;
    try {
      localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(list));
    } catch {}

    // Dispatch balance update immediately to all app listeners
    window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: updatedUser }));
    window.dispatchEvent(new CustomEvent('watchpay_data_updated'));

    // Push to central server so Admin sees it and server balance is deducted immediately
    fetch('/api/withdrawals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newWithdrawal),
    }).catch((e) => console.warn('Failed to sync withdrawal to server:', e));

    this.addNotification({
      userId: req.userId,
      title: 'Withdrawal Submitted ⏳',
      message: `₹${req.amount.toLocaleString('en-IN')} का निकासी अनुरोध दर्ज हुआ। बैंक खाता: ${req.bankDetails.bankName}`,
      type: 'WITHDRAWAL',
    });

    return { success: true, request: newWithdrawal, user: updatedUser };
  }

  async reviewWithdrawalAsync(withdrawalId: string, status: 'APPROVED' | 'REJECTED', note?: string): Promise<WithdrawalRequest | null> {
    let serverUser: User | null = null;
    let serverWd: WithdrawalRequest | null = null;

    try {
      const res = await fetch(`/api/withdrawals/${withdrawalId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.withdrawal) serverWd = data.withdrawal;
        if (data.user) serverUser = data.user;
      }
    } catch (e) {
      console.warn('Network reviewWithdrawalAsync error:', e);
    }

    const list = this.getWithdrawals();
    const idx = list.findIndex((w) => w.id === withdrawalId);
    let targetWd: WithdrawalRequest | null = serverWd;

    if (idx !== -1) {
      list[idx].status = status;
      list[idx].reviewedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
      list[idx].reviewNote = note || (status === 'APPROVED' ? 'Dispatched to Bank via IMPS' : 'Rejected by Admin');
      if (serverWd) {
        list[idx] = { ...list[idx], ...serverWd };
      }
      targetWd = list[idx];
      this.inMemoryWithdrawals = list;
      try {
        localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(list));
      } catch {}
    }

    if (targetWd) {
      const users = this.getAllUsers();
      const cleanWdMobile = targetWd.mobile ? targetWd.mobile.replace(/\D/g, '').slice(-10) : '';
      const uIdx = users.findIndex(
        (u) => String(u.id) === String(targetWd!.userId) || (cleanWdMobile && (u.mobile || '').replace(/\D/g, '').slice(-10) === cleanWdMobile)
      );

      if (uIdx !== -1) {
        if (serverUser) {
          // Use authoritative server user balance
          users[uIdx] = { ...users[uIdx], ...serverUser };
        } else if (status === 'REJECTED') {
          // Offline fallback only: refund once
          users[uIdx].balance = +(Number(users[uIdx].balance || 0) + targetWd.amount).toFixed(2);
        } else if (status === 'APPROVED') {
          users[uIdx].totalWithdrawal = +(Number(users[uIdx].totalWithdrawal || 0) + targetWd.amount).toFixed(2);
        }
        try {
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        } catch {}

        const cur = this.getCurrentUser();
        if (cur && (String(cur.id) === String(users[uIdx].id) || (cleanWdMobile && (cur.mobile || '').replace(/\D/g, '').slice(-10) === cleanWdMobile))) {
          this.setCurrentUser(users[uIdx]);
          window.dispatchEvent(new CustomEvent('watchpay_balance_updated', { detail: users[uIdx] }));
        }
      }

      this.addNotification({
        userId: targetWd.userId,
        title: status === 'APPROVED' ? 'Withdrawal Dispatched! 💸' : 'Withdrawal Refunded ↩️',
        message: status === 'APPROVED'
          ? `₹${targetWd.amount.toLocaleString('en-IN')} dispatched to ${targetWd.bankDetails?.bankName || 'Bank'} via IMPS.`
          : `Withdrawal for ₹${targetWd.amount.toLocaleString('en-IN')} was rejected and returned to wallet. Reason: ${targetWd.reviewNote}`,
        type: 'WITHDRAWAL',
      });
    }

    window.dispatchEvent(new CustomEvent('watchpay_data_updated'));
    return targetWd;
  }

  reviewWithdrawal(withdrawalId: string, status: 'APPROVED' | 'REJECTED', note?: string): WithdrawalRequest | null {
    this.reviewWithdrawalAsync(withdrawalId, status, note).catch((e) => console.warn(e));
    const list = this.getWithdrawals();
    return list.find((w) => w.id === withdrawalId) || null;
  }

  // Bank Details
  getBankDetails(userId: string): BankDetails[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BANK_DETAILS);
      if (data) {
        const parsed: BankDetails[] = JSON.parse(data);
        return parsed.filter((b) => b.userId === userId);
      }
    } catch {
      // fallback
    }

    if (userId === '237645') {
      const defaultBank: BankDetails = {
        id: 'bank_101',
        userId: '237645',
        accountHolder: 'MANOJ KUMAR',
        bankName: 'State Bank of India',
        accountNumber: '39281029381',
        ifsc: 'SBIN0001429',
        upiId: '7667340425@ybl',
        isDefault: true,
        createdAt: '2026-10-10 11:30:00',
      };
      localStorage.setItem(STORAGE_KEYS.BANK_DETAILS, JSON.stringify([defaultBank]));
      return [defaultBank];
    }
    return [];
  }

  saveBankDetails(bank: Omit<BankDetails, 'id' | 'createdAt'>): BankDetails {
    const listRaw = localStorage.getItem(STORAGE_KEYS.BANK_DETAILS);
    const list: BankDetails[] = listRaw ? JSON.parse(listRaw) : [];

    const newBank: BankDetails = {
      ...bank,
      id: `bank_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    if (bank.isDefault) {
      list.forEach((b) => {
        if (b.userId === bank.userId) b.isDefault = false;
      });
    }

    list.push(newBank);
    localStorage.setItem(STORAGE_KEYS.BANK_DETAILS, JSON.stringify(list));
    return newBank;
  }

  deleteBankDetails(bankId: string, userId: string): boolean {
    const listRaw = localStorage.getItem(STORAGE_KEYS.BANK_DETAILS);
    if (!listRaw) return false;
    let list: BankDetails[] = JSON.parse(listRaw);
    list = list.filter((b) => !(b.id === bankId && b.userId === userId));
    localStorage.setItem(STORAGE_KEYS.BANK_DETAILS, JSON.stringify(list));
    return true;
  }

  // Notifications
  getNotifications(userId: string): AppNotification[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (data) {
        const parsed: AppNotification[] = JSON.parse(data);
        return parsed.filter((n) => n.userId === userId || n.userId === 'all');
      }
    } catch {
      // fallback
    }
    return [];
  }

  addNotification(notif: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>): AppNotification {
    const listRaw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const list: AppNotification[] = listRaw ? JSON.parse(listRaw) : [];

    const item: AppNotification = {
      ...notif,
      id: `ntf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    list.unshift(item);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list.slice(0, 100)));
    return item;
  }

  markAllNotificationsAsRead(userId: string) {
    const listRaw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!listRaw) return;
    const list: AppNotification[] = JSON.parse(listRaw);
    list.forEach((n) => {
      if (n.userId === userId || n.userId === 'all') n.isRead = true;
    });
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  }
}

export const storage = new AppStorage();
