'use client';

import React from 'react';
import { X, Smartphone, Radio, QrCode, CheckCircle, ArrowRight, Video, Sparkles } from 'lucide-react';

export interface GoLiveRedirectSheetProps {
  isOpen: boolean;
  onClose: () => void;
  seatIndex?: number | null;
  roomTitle?: string;
  source?: string;
  isUr?: boolean;
}

export const GoLiveRedirectSheet: React.FC<GoLiveRedirectSheetProps> = ({
  isOpen,
  onClose,
  seatIndex,
  roomTitle,
  source,
  isUr = false,
}) => {
  if (!isOpen) return null;

  const hasSeat = typeof seatIndex === 'number' && seatIndex > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="go-live-redirect-sheet"
      data-seat-index={hasSeat ? seatIndex : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-md bg-white border border-divider rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 text-textPrimary space-y-5 overflow-hidden animate-in slide-in-from-bottom-4 duration-200"
        onClick={(e) => e.stopPropagation()}
        dir={isUr ? 'rtl' : 'ltr'}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Capsule */}
        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary via-purple-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20 shrink-0">
            <Radio className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-[10px] font-black uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
              <span>{hasSeat ? `Party Seat #${seatIndex}` : 'Broadcasting'}</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-textPrimary tracking-tight mt-1">
              {hasSeat
                ? isUr
                  ? `سیٹ #${seatIndex} پر شامل ہوں (موبائل ایپ)`
                  : `Join Seat #${seatIndex} on Mobile`
                : isUr
                ? 'براڈکاسٹنگ کیگیو لائیو موبائل پر دستیاب ہے'
                : 'Go Live on Kigio Live Mobile'}
            </h2>
          </div>
        </div>

        {/* Explanatory Banner */}
        <div className="p-3.5 rounded-2xl bg-bgPage border border-divider space-y-2 text-xs">
          <p className="text-textSecondary leading-relaxed">
            {hasSeat
              ? isUr
                ? `کیمرہ اور مائیکروفون براڈکاسٹنگ آپ کے موبائل فون پر رہتی ہے۔ سیٹ #${seatIndex} پر بولنے اور آڈیو اسٹریمنگ کے لیے کیگیو لائیو موبائل ایپ استعمال کریں۔`
                : `Camera and microphone stay on phone. Speaking and broadcasting from Seat #${seatIndex} are hosted exclusively on the Kigio Live mobile app.`
              : isUr
              ? 'کیمرہ براڈکاسٹنگ، بیوٹی فلٹرز، اسٹوڈیو اینیمیشنز اور پی کے بیٹلز مکمل طور پر کیگیو لائیو موبائل ایپ پر میسر ہیں۔ کیمرہ اور مائیکروفون فون پر رہتے ہیں۔'
              : 'Camera and microphone stay on phone. Live camera streaming, face beautification filters, virtual studio effects, and PK battles are hosted exclusively on the Kigio Live mobile app.'}
          </p>
          <div className="flex items-center gap-2 text-[11px] text-amber-800 font-semibold pt-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              {isUr
                ? 'ڈیسک ٹاپ ویب پر لائیو ویونگ، چیٹ اور گفٹس کا بھرپور لطف اٹھائیں جبکہ لاؤنج کھلا رہتا ہے۔'
                : 'Desktop web provides full live viewing, interactive chat, and gifting while your room remains active.'}
            </span>
          </div>
        </div>

        {/* QR Code & Mobile Prompt */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-bgPage via-purple-50/50 to-amber-50/30 border border-divider flex items-center gap-4">
          {/* Simulated QR Code */}
          <div className="w-20 h-20 rounded-xl bg-white p-1.5 shrink-0 flex flex-col justify-between shadow-sm border border-divider">
            <div className="w-full h-full bg-gray-900 rounded-md p-1 flex flex-col justify-between">
              <div className="flex justify-between">
                <div className="w-4 h-4 border border-white rounded-xs bg-primary" />
                <div className="w-4 h-4 border border-white rounded-xs bg-white" />
              </div>
              <div className="text-[8px] font-black text-center text-white">LIVE</div>
              <div className="flex justify-between">
                <div className="w-4 h-4 border border-white rounded-xs bg-white" />
                <div className="w-4 h-4 border border-white rounded-xs bg-primary" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-textPrimary">
              <Smartphone className="w-3.5 h-3.5 text-primary" />
              <span>{isUr ? 'اسکین کریں اور لائیو جائیں' : 'Scan to Broadcast'}</span>
            </div>
            <p className="text-[11px] text-textSecondary leading-tight">
              {isUr
                ? 'اپنے فون کے کیمرہ سے کیو آر کوڈ اسکین کریں اور فوری لائیو اسٹریمنگ شروع کریں۔'
                : 'Scan with your mobile camera to launch the broadcaster studio on iOS or Android.'}
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
          >
            {isUr ? 'ویب براؤز جاری رکھیں' : 'Continue on Web'}
          </button>

          <a
            href="/download"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              window.open('/download', '_blank');
            }}
            className="flex-1 py-2.5 rounded-full bg-cta-gradient text-white text-xs font-black shadow-lg shadow-purple-500/25 hover:brightness-110 active:scale-95 transition text-center flex items-center justify-center gap-1"
          >
            <span>{isUr ? 'ایپ حاصل کریں' : 'Get Mobile App'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default GoLiveRedirectSheet;
