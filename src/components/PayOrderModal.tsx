import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  Gift,
  ShieldCheck,
  ExternalLink,
  CreditCard,
  Check,
  AlertTriangle,
  Zap,
  Clock,
} from 'lucide-react';
import { Order, User } from '../types';
import { storage, getBonusPercentage } from '../services/storage';
import { sound } from '../services/sound';

// Official RupayEx payment links strictly mapped to each specific order amount
export const ORDER_PAY_LINKS: Record<number, string> = {
  119: 'https://rupayex.net/pay-link/13a643dc670e936367c841ce0520a9bb',
  587: 'https://rupayex.net/pay-link/c74ce1f151fcb000420a3ba98b924dce',
  987: 'https://rupayex.net/pay-link/2f2c3712a58fbebec8034b3a068836c7',
  954: 'https://rupayex.net/pay-link/34add312b8843a81184802c7be6dcd9d',
  1207: 'https://rupayex.net/pay-link/da4cad2c0a51ec72cd8efab910020315',
  1907: 'https://rupayex.net/pay-link/63e64bf711d802ec960a3da15e14ec68',
  2987: 'https://rupayex.net/pay-link/7458e4938fd53e78dbdfc79f0f89c312',
  3500: 'https://rupayex.net/pay-link/b0457c6e58abda5d259cf367739a3f14',
  3599: 'https://rupayex.net/pay-link/9a47f03bef9c7d14b99c8604de2089eb',
  3998: 'https://rupayex.net/pay-link/922d91e664cfd093eefab72a700bbd2a',
  4598: 'https://rupayex.net/pay-link/49503763bba38db834dbe8373f3287da',
  4876: 'https://rupayex.net/pay-link/f10045b0a8bb1acdc852112857c5270a',
  5999: 'https://rupayex.net/pay-link/8627ae737e704bf157d32c8622ca0ade',
  5987: 'https://rupayex.net/pay-link/9551d5ae3342fdaf3adbd9bad6c957ba',
  5688: 'https://rupayex.net/pay-link/01e67235731e200db9222f543e5533ce',
  5433: 'https://rupayex.net/pay-link/9f8190157a2574576bbc014b848bdeb4',
  6789: 'https://rupayex.net/pay-link/53a81cc2a87772934434b7080410a875',
  6543: 'https://rupayex.net/pay-link/3dd8a5af0423230c1bf6e10a36e60a81',
  7323: 'https://rupayex.net/pay-link/a2b80d60d3ea7882a21a9c729bfb70ec',
  7906: 'https://rupayex.net/pay-link/cbd0dcdef3ba690b76c38bc0690212c0',
  8096: 'https://rupayex.net/pay-link/cc29f32869fd1b2500417fd43b983762',
  8999: 'https://rupayex.net/pay-link/2ef04f42829bb5fcd7b0600fec2a5128',
  9876: 'https://rupayex.net/pay-link/12a40e66319fbd64d183817c1cce4431',
  9985: 'https://rupayex.net/pay-link/4ae05efe61c316b06d357d443486fc6c',
  10876: 'https://rupayex.net/pay-link/0fedca85ef1208a2c25e74d786f0842f',
  12876: 'https://rupayex.net/pay-link/03ce98fc256887b76aafe3b4065dde62',
  14665: 'https://rupayex.net/pay-link/22416847e20751633a89ef6b60f58518',
  15908: 'https://rupayex.net/pay-link/5393bfe8d9330fa2eac5487abe56409e',
  16986: 'https://rupayex.net/pay-link/cf6c1509c538caf2e64b33b005a8828f',
  17997: 'https://rupayex.net/pay-link/1733693292d71a4a0a5e3d349221596e',
  18086: 'https://rupayex.net/pay-link/0883d0f46c6caf58a0df210dc6d149ca',
};

interface PayOrderModalProps {
  order: Order | null;
  user: User | null;
  onClose: () => void;
  onGoToOrders?: (tab?: 'SUCCESS' | 'PENDING' | 'FAILED') => void;
  onSuccess: (updatedUser: User, updatedOrder: Order) => void;
}

export const PayOrderModal: React.FC<PayOrderModalProps> = ({
  order,
  user,
  onClose,
  onGoToOrders,
  onSuccess,
}) => {
  // Flow states
  const [processingStep, setProcessingStep] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!order) return null;

  // USER REQUIREMENT: "Guaranteed bonus and cashback amount dono add nahi hona chahiye order केवल guaranteed bonus add hona chahiye"
  // Strictly add ONLY guaranteed bonus to the order amount
  const totalReturn = +(order.amount + order.bonus).toFixed(2);
  const targetPayLink = ORDER_PAY_LINKS[order.amount];
  const hasRupayLink = Boolean(targetPayLink);

  const handlePayButtonClick = () => {
    sound.playClick();
    setErrorMessage('');

    if (!user) {
      setErrorMessage('कृपया पहले लॉगिन करें');
      return;
    }

    if (targetPayLink) {
      window.open(targetPayLink, '_blank');
    }

    setIsProcessing(true);
    setProcessingStep(1);

    // Step 1: Verification (0.7s)
    setTimeout(() => {
      setProcessingStep(2);

      // Step 2: Registering Pending Deposit Request (0.7s)
      setTimeout(() => {
        setProcessingStep(3);

        // Step 3: Admin Review Queue dispatched (0.6s)
        setTimeout(() => {
          setIsProcessing(false);
          setIsSubmitted(true);
          sound.playSuccess();

          // USER REQUEST COMPLIANCE:
          // Deposit admin panel se approve hone par hi balance me add hoga
          storage.submitDeposit({
            userId: user.id,
            username: user.username,
            mobile: user.mobile,
            amount: totalReturn,
            method: 'PAY_GATEWAY',
            utr: `Order #${order.orderNumber} Payout`,
            orderId: order.id,
            orderNumber: order.orderNumber,
          });

          // Mark order in PROCESSING status
          const updatedOrder = storage.updateOrder(order.id, {
            status: 'PROCESSING',
            claimedBy: user.username,
            claimedByPhone: user.mobile,
            claimedAt: new Date().toISOString(),
            transactionId: `PAY-${Date.now().toString().slice(-8)}`,
          });

          // Send push notification about submission
          storage.addNotification({
            userId: user.id,
            title: `Order #${order.orderNumber} Submitted (Pending Approval)`,
            message: `ऑर्डर भुगतान सफलतापूर्वक दर्ज हो गया है। एडमिन पैनल से अप्रूव होने पर ₹${totalReturn} आपकी आईडी में क्रेडिट होगा।`,
            type: 'ORDER',
          });

          if (updatedOrder) {
            onSuccess(user, updatedOrder);
          }
        }, 600);
      }, 700);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0c121d] border border-slate-800 p-5 sm:p-6 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-48 h-32 bg-emerald-500/10 blur-3xl pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {isSubmitted ? (
          /* SUBMITTED SCREEN WITH PENDING APPROVAL CONFIRMATION */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-500/30">
              <Clock size={36} />
            </div>

            <div className="space-y-1">
              <span className="px-3 py-1 rounded-full bg-amber-950 text-amber-400 border border-amber-500/40 text-[11px] font-extrabold uppercase tracking-wider inline-block">
                Pending Admin Approval
              </span>
              <h2 className="text-xl font-extrabold text-white">ऑर्डर भुगतान सबमिट हो गया!</h2>
              <p className="text-xs text-amber-300 font-medium max-w-xs mx-auto leading-relaxed">
                एडमिन पैनल से अप्रूव करने पर ही यह डिपॉजिट सफल होगा और राशि आपकी आईडी में क्रेडिट होगी।
              </p>
            </div>

            {/* Return Summary Card */}
            <div className="p-4 rounded-2xl bg-[#080d14] border border-amber-500/30 text-left space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Order Payout:</span>
                <span className="font-mono text-white">₹{order.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Merchant Platform:</span>
                <span className="font-bold text-emerald-400">{order.platform}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Guaranteed Bonus ({order.cashbackPercent || getBonusPercentage(order.amount)}%):</span>
                <span className="font-mono text-emerald-400">+₹{order.bonus}</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold">
                <span className="text-slate-300">Approval Amount:</span>
                <span className="font-mono text-emerald-400 text-base">
                  ₹{totalReturn.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all"
            >
              Done / वापस जाएं
            </button>
          </div>
        ) : isProcessing ? (
          /* STEP-BY-STEP SUBMISSION ANIMATION */
          <div className="py-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mx-auto"></div>

            <div className="space-y-2">
              <h3 className="text-lg font-black text-white">ऑर्डर सबमिट हो रहा है...</h3>
              <p className="text-xs text-slate-400">
                कृपया विंडो बंद न करें, डेटा सुरक्षित रूप से भेजा जा रहा है
              </p>
            </div>

            {/* Steps indicator */}
            <div className="space-y-2 max-w-xs mx-auto text-left text-xs">
              <div
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  processingStep >= 1
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900/50 border-slate-800 text-slate-600'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    processingStep >= 1 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'
                  }`}
                ></div>
                <span>1. भुगतान विवरण सत्यापित किया जा रहा है...</span>
              </div>

              <div
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  processingStep >= 2
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900/50 border-slate-800 text-slate-600'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    processingStep >= 2 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'
                  }`}
                ></div>
                <span>2. ऑर्डर वेरिफिकेशन क्यू में दर्ज हो रहा है...</span>
              </div>

              <div
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  processingStep >= 3
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900/50 border-slate-800 text-slate-600'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    processingStep >= 3 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'
                  }`}
                ></div>
                <span>3. एडमिन अप्रूवल हेतु सुरक्षित रूप से भेजा गया...</span>
              </div>
            </div>
          </div>
        ) : (
          /* FORM VIEW */
          <div className="space-y-4">
            {/* Modal Header */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Gift size={11} /> {order.cashbackPercent || getBonusPercentage(order.amount)}% Guaranteed Bonus
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  #{order.orderNumber}
                </span>
              </div>
              <h2 className="text-xl font-black text-white">Pay Order Payout</h2>
              <p className="text-xs text-slate-400">
                {order.platform} मर्चेंट ऑर्डर का भुगतान करें
              </p>
            </div>

            {/* AUTOMATIC PENDING CONFIRMATION BANNER */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0"></span>
                <div>
                  <div className="text-xs font-bold text-amber-300">ऑर्डर पेंडिंग में दर्ज हो गया है</div>
                  <div className="text-[10px] text-slate-400">भुगतान करके स्क्रीनशॉट सबमिट करें</div>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-500/40 text-[10px] font-mono font-bold shrink-0">
                PENDING ⏳
              </span>
            </div>

            {/* Order Price & Return Breakdown Card */}
            <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Merchant Platform:</span>
                <span className="font-extrabold text-emerald-400">{order.platform}</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Order Amount:</span>
                <span className="font-mono font-bold text-white">
                  ₹{order.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Guaranteed Bonus ({order.cashbackPercent || getBonusPercentage(order.amount)}%):</span>
                <span className="text-emerald-400 font-bold font-mono">+₹{order.bonus}</span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-300">You Receive:</span>
                <span className="text-lg font-black text-emerald-400 font-mono">
                  ₹{totalReturn.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* PAYMENT ACTION BUTTON (REPLACED QR CODE) */}
            <div className="p-3.5 rounded-2xl bg-[#080d14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300">Payment Gateway</span>
                {hasRupayLink ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px] tracking-wider uppercase border border-emerald-500/40 flex items-center gap-1">
                    <Zap size={11} className="fill-emerald-400" />
                    <span>RupayEx Link Active</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-mono">
                    Online Pay
                  </span>
                )}
              </div>

              {/* MAIN PAY BUTTON */}
              <button
                type="button"
                onClick={handlePayButtonClick}
                className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 ${
                  hasRupayLink
                    ? 'bg-gradient-to-r from-emerald-400 via-green-500 to-emerald-600 hover:from-emerald-300 hover:to-green-400 text-black shadow-emerald-500/40 animate-pulse'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
                }`}
              >
                <span>PAY ₹{order.amount.toLocaleString('en-IN')}</span>
                {hasRupayLink ? (
                  <ExternalLink size={17} className="text-black shrink-0" />
                ) : (
                  <CreditCard size={17} className="text-black shrink-0" />
                )}
              </button>

              {/* DIRECT BUTTON TO VIEW IN PENDING ORDERS */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  if (onGoToOrders) {
                    onGoToOrders('PENDING');
                  } else {
                    onClose();
                  }
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <span>📂</span>
                <span>पेंडिंग ऑर्डर्स में देखें व स्क्रीनशॉट सबमिट करें →</span>
              </button>

              {hasRupayLink ? (
                <div className="text-[11px] text-emerald-400 font-medium text-center">
                  ⚡ क्लिक करते ही आधिकारिक पेमेंट लिंक खुलेगा और ऑर्डर पेंडिंग में रहेगा
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 text-center">
                  ⚡ भुगतान पूरा करके स्क्रीनशॉट अपलोड करें
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-300 font-medium">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>एडमिन अनुमोदन (Approval) के बाद राशि आईडी में जुड़ेगी</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
