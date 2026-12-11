import React from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { X, ShieldCheck, Lock, Eye, Database, Trash2, CheckCircle2 } from 'lucide-react';

export const PrivacyNoticeModal: React.FC = () => {
  const { isPrivacyNoticeOpen, setIsPrivacyNoticeOpen, setIsDeleteAccountOpen } = useGreenBag();

  if (!isPrivacyNoticeOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md max-h-[88dvh] rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 sm:p-6 shadow-tactile-fab relative flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#DDD4C1] dark:border-[#2E4238]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex items-center justify-center text-[#1F5C3F] dark:text-[#A9C7B3]">
              <ShieldCheck className="w-5 h-5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Campus Privacy Notice</h2>
              <p className="text-[10px] text-[#2E4036] dark:text-[#C3D8C9] font-semibold">EcoCarry Data Governance & Student Rights</p>
            </div>
          </div>
          <button
            onClick={() => setIsPrivacyNoticeOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] text-[#2E4036] dark:text-[#C3D8C9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs text-[#2E4036] dark:text-[#C3D8C9] pr-1">
          <div className="p-3 rounded-xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#2E7050]/20 dark:border-[#A9C7B3]/25">
            <span className="font-bold text-[#1F5C3F] dark:text-[#A9C7B3] block mb-1">Our Eco Commitment</span>
            <p className="text-[11px] leading-relaxed">
              EcoCarry is designed exclusively for Asia Pacific University campus bag sharing and plastic diversion.
              We collect only the bare minimum data required to facilitate loans and reward verified sustainability efforts.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-1.5 mb-1.5">
              <Database className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" /> 1. Data We Collect
            </h3>
            <ul className="space-y-1 list-disc list-inside text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
              <li><strong className="text-[#16201B] dark:text-[#F6F1E7]">Student Credentials:</strong> Full name, university email, and student ID.</li>
              <li><strong className="text-[#16201B] dark:text-[#F6F1E7]">Loan Records:</strong> Bag identifier (e.g. GB-1001), kiosk station ID, and borrow/return server timestamps.</li>
              <li><strong className="text-[#16201B] dark:text-[#F6F1E7]">Sustainability Metrics:</strong> Number of bags diverted, calculated carbon footprint avoided, and loyalty stamps.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-1.5 mb-1.5">
              <Lock className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" /> 2. Security & Verification
            </h3>
            <p className="text-[11px] leading-relaxed">
              All transactions are secured by Firebase Authentication and Firestore Security Rules.
              Points and stamps are verified through server-side rules and Firestore transactions to prevent unauthorized modifications.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-1.5 mb-1.5">
              <Eye className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" /> 3. No Commercial Tracking
            </h3>
            <p className="text-[11px] leading-relaxed">
              EcoCarry never sells, monetizes, or shares personal student data with commercial third parties.
              Data is retained strictly for the duration of your academic enrollment.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#ffdad6]/40 dark:bg-[#3A1617]/70 border border-[#ba1a1a]/20 dark:border-[#FFB4AB]/30">
            <h3 className="font-bold text-[#ba1a1a] dark:text-[#FFB4AB] flex items-center gap-1.5 mb-1">
              <Trash2 className="w-4 h-4 text-[#ba1a1a] dark:text-[#FFB4AB]" /> 4. Right to Deletion (GDPR & FERPA)
            </h3>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] leading-relaxed mb-2">
              You maintain full ownership of your data. You may delete your account and purge all active records,
              stamps, activity logs, and credentials at any time.
            </p>
            <button
              onClick={() => {
                setIsPrivacyNoticeOpen(false);
                setIsDeleteAccountOpen(true);
              }}
              className="text-xs font-bold text-[#ba1a1a] dark:text-[#FFB4AB] hover:underline flex items-center gap-1"
            >
              Open Account Deletion Option →
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-between">
          <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C]" /> APU Sustainability Office
          </span>
          <button
            onClick={() => setIsPrivacyNoticeOpen(false)}
            className="px-4 py-2 rounded-full bg-[#1F5C3F] dark:bg-[#2E7050] hover:bg-[#174A32] text-white text-xs font-bold transition-all shadow-tactile-sm"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
