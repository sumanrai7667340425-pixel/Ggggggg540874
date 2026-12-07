export type OrderPlatform =
  | 'STAKE'
  | '1WIN'
  | 'MELBET'
  | 'BC.GAME'
  | 'DAFABET'
  | 'BETWAY'
  | 'PARIMATCH'
  | '4RABET'
  | '1XBET'
  | 'MOSTBET';

export interface Order {
  id: string;
  orderNumber: string;
  amount: number;
  bonus: number; // 5.9% cashback bonus
  cashbackPercent: number; // 5.9%
  platform: OrderPlatform;
  status: 'AVAILABLE' | 'SOLD_OUT' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  claimedBy?: string;
  claimedByPhone?: string;
  userId?: string;
  claimedAt?: string;
  createdAt: string;
  soldOutAt?: string;
  screenshotUrl?: string;
  transactionId?: string;
}

export interface BankDetails {
  id: string;
  userId: string;
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  upiId?: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Referral {
  id: string;
  inviterId: string;
  inviterMobile: string;
  refereeId: string;
  refereeMobile: string;
  refereeUsername: string;
  ordersCompleted: number; // Target 5 orders
  targetOrders: number; // 5
  rewardAmount: number; // ₹200
  status: 'IN_PROGRESS' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approvedAt?: string;
  note?: string;
}

export interface User {
  id: string;
  username: string;
  mobile: string;
  password?: string;
  referralCode: string;
  referredBy?: string;
  balance: number;
  totalDeposit: number;
  totalWithdrawal: number;
  totalCommission: number;
  totalOrdersClaimed: number;
  totalInvited?: number;
  registeredAt: string;
  status: 'active' | 'suspended';
  browserInfo: string;
  device: string;
  ipAddress?: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  username: string;
  mobile: string;
  amount: number;
  method: 'UPI' | 'QR' | 'USDT' | 'PAY_GATEWAY';
  utr: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  screenshotUrl?: string;
  orderId?: string;
  orderNumber?: string;
  credited?: boolean;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  mobile: string;
  amount: number;
  bankDetails: BankDetails;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  settled?: boolean;
  refunded?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string; // 'all' or specific userId
  title: string;
  message: string;
  type: 'ORDER' | 'DEPOSIT' | 'WITHDRAWAL' | 'SYSTEM' | 'BONUS' | 'INVITE';
  isRead: boolean;
  createdAt: string;
  actionLink?: string;
}

export interface PlatformConfig {
  cashbackRate: number; // 5.9%
  inviteRewardAmount: number; // ₹200
  inviteOrdersRequired: number; // 5 orders
  depositUpiId: string;
  depositUpiName: string;
  usdtTrc20Address: string;
  usdtRateInr: number;
  isAutoSoldOutActive: boolean;
  soldOutIntervalSeconds: number;
  telegramSupportUrl: string;
  adminPassword?: string;
}

export interface VisitorRecord {
  id: string;
  mobile: string;
  ipAddress: string;
  device: string;
  browserInfo: string;
  sourceUrl: string;
  referralCode?: string;
  status: 'LINK_CLICKED' | 'REGISTERED' | 'DEPOSITING';
  firstClickedAt: string;
  lastActiveAt: string;
  clickCount: number;
}

