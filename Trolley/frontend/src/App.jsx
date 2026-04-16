import { useState, useEffect, useRef, useCallback } from "react";
import {
  CreditCard,
  Check,
  X,
  Lock,
  ArrowLeft,
  Loader2,
  ChevronRight,
  Shield,
  Banknote,
  AlertCircle,
  FileText,
  ShieldCheck,
} from "lucide-react";

// ─── Configuration ───────────────────────────────────────────────
const CONFIG = {
  recipientName: "Rishabh Kumar",
  recipientEmail: "r***********r@xoxoday.com",
  rewardAmount: 10,
  currency: "USD",
  expiryDate: "12 April 2027",
  companyName: "Xoxoday",
  orderId: "1783811",
  senderEmail: "rewards@xoxoday.com",
  taxThreshold: 2000,
};

const XOXODAY_LOGO = "https://cdn.prod.website-files.com/60080cdf80021f5e4cc61c9b/677ce00a58d6846a75d1764c_xoxoday.svg";

const US_STATES = [
  { value: "AL", label: "Alabama" },{ value: "AK", label: "Alaska" },{ value: "AZ", label: "Arizona" },
  { value: "AR", label: "Arkansas" },{ value: "CA", label: "California" },{ value: "CO", label: "Colorado" },
  { value: "CT", label: "Connecticut" },{ value: "DE", label: "Delaware" },{ value: "DC", label: "District of Columbia" },
  { value: "FL", label: "Florida" },{ value: "GA", label: "Georgia" },{ value: "HI", label: "Hawaii" },
  { value: "ID", label: "Idaho" },{ value: "IL", label: "Illinois" },{ value: "IN", label: "Indiana" },
  { value: "IA", label: "Iowa" },{ value: "KS", label: "Kansas" },{ value: "KY", label: "Kentucky" },
  { value: "LA", label: "Louisiana" },{ value: "ME", label: "Maine" },{ value: "MD", label: "Maryland" },
  { value: "MA", label: "Massachusetts" },{ value: "MI", label: "Michigan" },{ value: "MN", label: "Minnesota" },
  { value: "MS", label: "Mississippi" },{ value: "MO", label: "Missouri" },{ value: "MT", label: "Montana" },
  { value: "NE", label: "Nebraska" },{ value: "NV", label: "Nevada" },{ value: "NH", label: "New Hampshire" },
  { value: "NJ", label: "New Jersey" },{ value: "NM", label: "New Mexico" },{ value: "NY", label: "New York" },
  { value: "NC", label: "North Carolina" },{ value: "ND", label: "North Dakota" },{ value: "OH", label: "Ohio" },
  { value: "OK", label: "Oklahoma" },{ value: "OR", label: "Oregon" },{ value: "PA", label: "Pennsylvania" },
  { value: "RI", label: "Rhode Island" },{ value: "SC", label: "South Carolina" },{ value: "SD", label: "South Dakota" },
  { value: "TN", label: "Tennessee" },{ value: "TX", label: "Texas" },{ value: "UT", label: "Utah" },
  { value: "VT", label: "Vermont" },{ value: "VA", label: "Virginia" },{ value: "WA", label: "Washington" },
  { value: "WV", label: "West Virginia" },{ value: "WI", label: "Wisconsin" },{ value: "WY", label: "Wyoming" },
];

const TAX_CLASSIFICATIONS = [
  "Individual / Sole proprietor",
  "C Corporation",
  "S Corporation",
  "Partnership",
  "Trust / Estate",
  "LLC — C Corporation",
  "LLC — S Corporation",
  "LLC — Partnership",
  "Other",
];

// ─── Helpers ─────────────────────────────────────────────────────
function formatAmount(amount, currency) {
  return `${currency} ${amount}`;
}

function detectCardBrand(number) {
  const clean = number.replace(/\D/g, "");
  if (clean.startsWith("4")) return "visa";
  if (clean.startsWith("5") || clean.startsWith("2")) return "mastercard";
  if (clean.length > 0) return "generic";
  return null;
}

function formatCardNumberInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiryInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 2) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits;
}

function generateTxnId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `TXN-${id}`;
}

function formatSSN(value) {
  const d = value.replace(/\D/g, "").slice(0, 9);
  if (d.length <= 3) return d;
  if (d.length <= 5) return d.slice(0, 3) + "-" + d.slice(3);
  return d.slice(0, 3) + "-" + d.slice(3, 5) + "-" + d.slice(5);
}

function maskSSN(value) {
  const d = value.replace(/\D/g, "");
  if (d.length < 4) return value;
  return "\u2022\u2022\u2022-\u2022\u2022-" + d.slice(-4);
}

function formatEIN(value) {
  const d = value.replace(/\D/g, "").slice(0, 9);
  if (d.length <= 2) return d;
  return d.slice(0, 2) + "-" + d.slice(2);
}

function todayFormatted() {
  return new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

// ─── Card Brand SVGs ─────────────────────────────────────────────
function VisaIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 48 32" className={className}>
      <rect width="48" height="32" rx="4" fill="#1a1f71" />
      <text x="24" y="20" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" fontFamily="Arial">VISA</text>
    </svg>
  );
}

function MastercardIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 48 32" className={className}>
      <rect width="48" height="32" rx="4" fill="#f5f5f5" />
      <circle cx="18" cy="16" r="10" fill="#eb001b" />
      <circle cx="30" cy="16" r="10" fill="#f79e1b" />
      <path d="M24 8.5a10 10 0 000 15 10 10 0 000-15z" fill="#ff5f00" />
    </svg>
  );
}

function GenericCardIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 48 32" className={className}>
      <rect width="48" height="32" rx="4" fill="#e5e7eb" />
      <rect x="6" y="10" width="36" height="4" rx="1" fill="#9ca3af" />
      <rect x="6" y="18" width="20" height="3" rx="1" fill="#d1d5db" />
    </svg>
  );
}

function CardBrandBadge({ brand, size = "w-10 h-6" }) {
  if (brand === "visa") return <VisaIcon className={size} />;
  if (brand === "mastercard") return <MastercardIcon className={size} />;
  if (brand === "generic") return <GenericCardIcon className={size} />;
  return null;
}

// ─── PayPal Logo ─────────────────────────────────────────────────
function PayPalLogo({ className = "", card = false }) {
  if (card) {
    return (
      <svg viewBox="0 0 240 180" className={className}>
        <rect width="240" height="180" fill="#003087" />
        {/* PayPal double-P icon */}
        <g transform="translate(60, 30) scale(0.9)">
          <path d="M112.5 25.2c-3.8 0-7.1 2.8-7.7 6.5l-8.8 55.8c-0.1 0.5 0.3 1 0.8 1h10.7c2.7 0 5-1.9 5.4-4.6l2.4-15.2c0.6-3.7 3.9-6.5 7.7-6.5h5c16.7 0 26.4-8.1 28.9-24.1 1.1-7 0-12.5-3.4-16.4-3.7-4.2-10.2-6.5-18.6-6.5h-22.4z" fill="white" />
          <path d="M83 25.2c-3.8 0-7.1 2.8-7.7 6.5L66.5 87.5c-0.1 0.5 0.3 1 0.8 1h12.3c2.7 0 5-1.9 5.4-4.6l2.5-15.7c0.6-3.7 3.9-6.5 7.7-6.5h5c16.7 0 26.4-8.1 28.9-24.1 1.1-7 0-12.5-3.4-16.4-3.7-4.2-10.2-6.5-18.6-6.5H83z" fill="#009cde" />
        </g>
        <text x="120" y="155" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial">PayPal</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <rect width="80" height="80" rx="12" fill="#003087" />
      <g transform="translate(14, 12) scale(0.4)">
        <path d="M112.5 25.2c-3.8 0-7.1 2.8-7.7 6.5l-8.8 55.8c-0.1 0.5 0.3 1 0.8 1h10.7c2.7 0 5-1.9 5.4-4.6l2.4-15.2c0.6-3.7 3.9-6.5 7.7-6.5h5c16.7 0 26.4-8.1 28.9-24.1 1.1-7 0-12.5-3.4-16.4-3.7-4.2-10.2-6.5-18.6-6.5h-22.4z" fill="white" />
        <path d="M83 25.2c-3.8 0-7.1 2.8-7.7 6.5L66.5 87.5c-0.1 0.5 0.3 1 0.8 1h12.3c2.7 0 5-1.9 5.4-4.6l2.5-15.7c0.6-3.7 3.9-6.5 7.7-6.5h5c16.7 0 26.4-8.1 28.9-24.1 1.1-7 0-12.5-3.4-16.4-3.7-4.2-10.2-6.5-18.6-6.5H83z" fill="#009cde" />
      </g>
    </svg>
  );
}

// ─── Venmo Logo ──────────────────────────────────────────────────
function VenmoLogo({ className = "", card = false }) {
  if (card) {
    return (
      <svg viewBox="0 0 240 180" className={className}>
        <rect width="240" height="180" fill="#3D95CE" />
        {/* Venmo V icon */}
        <g transform="translate(75, 25)">
          <path d="M84.3 2.4c3.2 5.3 4.6 10.7 4.6 17.6 0 21.9-18.7 50.4-33.9 70.4H22.1L8.6 7.6l29.5-2.8 7.5 60.4c7-11.4 15.6-29.4 15.6-41.7 0-6.6-1.1-11.1-2.8-14.8L84.3 2.4z" fill="white" />
        </g>
        <text x="120" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="Arial">Venmo</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <rect width="80" height="80" rx="12" fill="#3D95CE" />
      <g transform="translate(18, 16) scale(0.45)">
        <path d="M84.3 2.4c3.2 5.3 4.6 10.7 4.6 17.6 0 21.9-18.7 50.4-33.9 70.4H22.1L8.6 7.6l29.5-2.8 7.5 60.4c7-11.4 15.6-29.4 15.6-41.7 0-6.6-1.1-11.1-2.8-14.8L84.3 2.4z" fill="white" />
      </g>
    </svg>
  );
}

// ─── Push to Card Logo ───────────────────────────────────────────
function PushToCardLogo({ className = "", card = false }) {
  if (card) {
    return (
      <svg viewBox="0 0 240 180" className={className}>
        <defs>
          <linearGradient id="ptcGradCard" x1="0" y1="0" x2="240" y2="180">
            <stop offset="0%" stopColor="#667eea" /><stop offset="100%" stopColor="#764ba2" />
          </linearGradient>
        </defs>
        <rect width="240" height="180" fill="url(#ptcGradCard)" />
        <rect x="55" y="55" width="130" height="80" rx="10" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="2.5" />
        <rect x="55" y="75" width="130" height="15" fill="white" fillOpacity="0.3" />
        <path d="M120 20L120 50M108 38L120 20L132 38" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="120" y="160" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial">PUSH TO DEBIT</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <rect width="80" height="80" rx="12" fill="url(#ptcGrad)" />
      <defs>
        <linearGradient id="ptcGrad" x1="0" y1="0" x2="80" y2="80">
          <stop offset="0%" stopColor="#667eea" /><stop offset="100%" stopColor="#764ba2" />
        </linearGradient>
      </defs>
      <rect x="15" y="25" width="50" height="32" rx="4" fill="white" fillOpacity="0.25" stroke="white" strokeWidth="1.5" />
      <rect x="15" y="33" width="50" height="6" fill="white" fillOpacity="0.35" />
      <path d="M40 12L40 24M35 18L40 12L45 18" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── W-9 Card Logo ───────────────────────────────────────────────
function W9CardLogo({ className = "" }) {
  return (
    <svg viewBox="0 0 240 180" className={className}>
      <defs>
        <linearGradient id="w9Grad" x1="0" y1="0" x2="240" y2="180">
          <stop offset="0%" stopColor="#059669" /><stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill="url(#w9Grad)" />
      {/* Document icon */}
      <rect x="60" y="30" width="50" height="60" rx="4" fill="white" fillOpacity="0.25" stroke="white" strokeWidth="2" />
      <path d="M72 48h26M72 56h20M72 64h24" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <path d="M96 30L110 44L110 30" fill="white" fillOpacity="0.15" />
      {/* Card icon */}
      <rect x="120" y="50" width="65" height="42" rx="5" fill="white" fillOpacity="0.25" stroke="white" strokeWidth="2" />
      <rect x="120" y="60" width="65" height="8" fill="white" fillOpacity="0.3" />
      {/* Arrow */}
      <path d="M115 55L115 40M109 46L115 55L121 46" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <text x="120" y="130" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold" fontFamily="Arial">W-9 + PUSH TO CARD</text>
      <text x="120" y="150" textAnchor="middle" fill="white" fillOpacity="0.7" fontSize="10" fontFamily="Arial">Tax Compliant Payout</text>
    </svg>
  );
}

// ─── Simple Step Indicator (dots) ────────────────────────────────
function StepIndicator({ current, total }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${
          i === current ? "w-8 bg-blue-600" : i < current ? "w-4 bg-blue-300" : "w-4 bg-gray-200"
        }`} />
      ))}
    </div>
  );
}

// ─── Processing Animation ────────────────────────────────────────
function ProcessingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-full border-4 border-gray-100 flex items-center justify-center">
          <CreditCard className="w-8 h-8 text-blue-600 animate-pulse" />
        </div>
        <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-blue-600 animate-spin" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing your payout...</h3>
      <p className="text-sm text-gray-500">Please do not close this window</p>
    </div>
  );
}

// ─── Success Checkmark ───────────────────────────────────────────
function SuccessCheckmark() {
  return (
    <div className="flex items-center justify-center mb-6">
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-[scaleIn_0.4s_ease-out]">
        <Check className="w-10 h-10 text-green-600" strokeWidth={3} />
      </div>
    </div>
  );
}

// ─── Modal Wrapper ───────────────────────────────────────────────
function Modal({ open, onClose, children, wide = false }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className={`relative bg-white rounded-2xl w-full ${wide ? "max-w-xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto shadow-2xl animate-[slideUp_0.3s_ease-out]`}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

// ─── Reward Badge ────────────────────────────────────────────────
function RewardBadge() {
  return (
    <div className="text-right">
      <div className="inline-block border-2 border-gray-800 rounded-full px-5 py-1.5 text-sm font-bold text-gray-800 bg-white">
        Your Reward: {formatAmount(CONFIG.rewardAmount, CONFIG.currency)}
      </div>
      <div className="text-xs text-gray-500 mt-1.5">Link Valid Till: {CONFIG.expiryDate}</div>
    </div>
  );
}

// ─── OTP Screen (shared) ─────────────────────────────────────────
function OtpVerifyScreen({ onBack, onVerified, countdown, setCountdown, buttonLabel = "Collect Voucher", otpEmail }) {
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const otpRefs = useRef([]);
  const allFilled = otpValues.every((v) => v.length === 1);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown, setCountdown]);

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otpValues];
    next[idx] = val;
    setOtpValues(next);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKey = (idx, e) => {
    if (e.key === "Backspace" && !otpValues[idx] && idx > 0) otpRefs.current[idx - 1]?.focus();
  };

  const emailDisplay = otpEmail || CONFIG.recipientEmail;

  return (
    <div className="p-8 text-center">
      <div className="flex items-center gap-3 mb-2 text-left">
        <button onClick={onBack} className="text-gray-600 hover:text-gray-900 cursor-pointer bg-transparent border-0">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900">Verify your email address</h3>
      </div>
      <p className="text-sm text-blue-600 mb-7 text-left pl-8">
        Enter the OTP we just sent to the email address {emailDisplay}
      </p>
      <div className="flex justify-center gap-3 mb-4">
        {otpValues.map((v, i) => (
          <input key={i} ref={(el) => (otpRefs.current[i] = el)} type="text" inputMode="numeric" maxLength={1}
            value={v} onChange={(e) => handleOtpChange(i, e.target.value)} onKeyDown={(e) => handleOtpKey(i, e)}
            className={`w-13 h-14 border-2 rounded-lg text-center text-xl font-semibold outline-none transition-colors ${v ? "border-pink-500" : "border-gray-200"} focus:border-pink-500`}
          />
        ))}
      </div>
      <p className="text-sm text-blue-600 mb-6">
        {countdown > 0 ? `Resend OTP in ${countdown} second(s)` : (
          <button onClick={() => setCountdown(60)} className="text-blue-600 underline cursor-pointer bg-transparent border-0 text-sm">Resend OTP</button>
        )}
      </p>
      <button onClick={() => allFilled && onVerified()} disabled={!allFilled}
        className={`w-full font-semibold py-4 rounded-lg transition-colors cursor-pointer text-white border-0 ${allFilled ? "bg-gray-900 hover:bg-gray-800" : "bg-gray-400 cursor-not-allowed"}`}>
        {buttonLabel}
      </button>
      <p className="text-xs text-gray-400 mt-3">Cancellation is not applicable once this voucher is issued.</p>
      <div className="text-xs text-gray-400 mt-3 space-x-4">
        <a href="#" className="hover:text-gray-600">Terms & conditions</a><span>|</span><a href="#" className="hover:text-gray-600">How to use</a>
      </div>
    </div>
  );
}

// ─── Shared input class helper ───────────────────────────────────
const inputCls = "w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-colors";
const selectCls = "w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-colors bg-white appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%23888%22%20d%3D%22M6%208L1%203h10z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_14px_center]";

// ═════════════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ═════════════════════════════════════════════════════════════════

export default function App() {
  // Screen: "landing" | "catalog" | "success"
  const [screen, setScreen] = useState("landing");
  // Modal: null | "paypal" | "venmo" | "pushtocard" | "w9pushtocard"
  const [activeModal, setActiveModal] = useState(null);
  // Push-to-card step: "info" | "otp" | "card-entry" | "review" | "processing" | "success" | "failure"
  const [ptcStep, setPtcStep] = useState("info");
  // PayPal/Venmo step: "info" | "otp" | "input" | "input-otp" | "processing" | "success"
  const [walletStep, setWalletStep] = useState("info");
  // W-9 step: "email" | "otp" | "otp-success" | "us-person" | "w9-address" | "w9-tin" | "w9-success" | "card-entry" | "review" | "processing" | "ptc-success" | "ptc-failure"
  const [w9Step, setW9Step] = useState("email");
  // Final success
  const [finalOrderId, setFinalOrderId] = useState("");
  // Demo failure toggle
  const [simulateFailure, setSimulateFailure] = useState(false);
  // OTP countdown
  const [otpCountdown, setOtpCountdown] = useState(60);

  // ── Card form state ──
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardZip, setCardZip] = useState("");
  const [cardErrors, setCardErrors] = useState({});
  const [cardTouched, setCardTouched] = useState({});

  // ── Wallet input ──
  const [walletInput, setWalletInput] = useState("");

  // ── W-9 form state ──
  const [w9USPerson, setW9USPerson] = useState(null); // true | false | null
  const [w9LegalName, setW9LegalName] = useState("");
  const [w9BusinessName, setW9BusinessName] = useState("");
  const [w9TaxClass, setW9TaxClass] = useState("Individual / Sole proprietor");
  const [w9Street, setW9Street] = useState("");
  const [w9City, setW9City] = useState("");
  const [w9State, setW9State] = useState("");
  const [w9Zip, setW9Zip] = useState("");
  const [w9TinType, setW9TinType] = useState("ssn"); // "ssn" | "ein"
  const [w9SSN, setW9SSN] = useState("");
  const [w9SSNMasked, setW9SSNMasked] = useState(false);
  const [w9EIN, setW9EIN] = useState("");
  const [w9CertChecked, setW9CertChecked] = useState(false);
  const [w9Signature, setW9Signature] = useState("");
  const [w9Consent1099, setW9Consent1099] = useState(false);
  // W-9 OTP
  const [w9OtpValues, setW9OtpValues] = useState(Array(6).fill(""));
  const w9OtpRefs = useRef([]);
  const [w9OtpCountdown, setW9OtpCountdown] = useState(30);

  // ── Derived ──
  const cardDigits = cardNumber.replace(/\D/g, "");
  const cardBrand = detectCardBrand(cardNumber);
  const last4 = cardDigits.slice(-4);
  const txnRef = useRef(generateTxnId());

  const isCardFormValid =
    cardName.trim().length >= 2 && cardDigits.length >= 15 &&
    cardExpiry.replace(/\D/g, "").length === 4 && cardCvv.length >= 3 && cardZip.length === 5;

  // W-9 address step valid
  const isW9AddressValid = w9LegalName.trim().length >= 2 && w9Street.trim() && w9City.trim() && w9State && w9Zip.length === 5;
  // W-9 TIN step valid
  const w9TinValue = w9TinType === "ssn" ? w9SSN : w9EIN;
  const w9TinDigits = w9TinValue.replace(/\D/g, "");
  const isW9TinValid = w9TinDigits.length === 9 && w9CertChecked && w9Signature.trim().length >= 2;

  // ── Card field validation ──
  const validateCardField = useCallback((field, value) => {
    const errs = {};
    if (field === "cardName" && value.trim().length < 2) errs.cardName = "Enter cardholder name";
    if (field === "cardNumber" && value.replace(/\D/g, "").length < 15) errs.cardNumber = "Enter a valid card number";
    if (field === "cardExpiry") {
      const d = value.replace(/\D/g, "");
      if (d.length < 4) errs.cardExpiry = "Enter MM/YY";
      else if (parseInt(d.slice(0, 2)) < 1 || parseInt(d.slice(0, 2)) > 12) errs.cardExpiry = "Invalid month";
    }
    if (field === "cardCvv" && value.length < 3) errs.cardCvv = "Enter CVV";
    if (field === "cardZip" && value.length < 5) errs.cardZip = "Enter 5-digit ZIP";
    return errs;
  }, []);

  const handleCardBlur = (field, value) => {
    setCardTouched((t) => ({ ...t, [field]: true }));
    const errs = validateCardField(field, value);
    setCardErrors((prev) => ({ ...prev, ...errs }));
    if (!errs[field]) setCardErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  // ── Resets ──
  const resetCardForm = (prefillName = "", prefillZip = "") => {
    setCardName(prefillName);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardZip(prefillZip);
    setCardErrors({});
    setCardTouched({});
    setPtcStep("info");
    txnRef.current = generateTxnId();
  };

  const resetW9Form = () => {
    setW9Step("email");
    setW9USPerson(null);
    setW9LegalName("");
    setW9BusinessName("");
    setW9TaxClass("Individual / Sole proprietor");
    setW9Street("");
    setW9City("");
    setW9State("");
    setW9Zip("");
    setW9TinType("ssn");
    setW9SSN("");
    setW9SSNMasked(false);
    setW9EIN("");
    setW9CertChecked(false);
    setW9Signature("");
    setW9Consent1099(false);
    setW9OtpValues(Array(6).fill(""));
    setW9OtpCountdown(30);
    setSimulateFailure(false);
  };

  const resetWalletModal = () => {
    setWalletInput("");
    setWalletStep("info");
    setOtpCountdown(60);
  };

  const openModal = (type) => {
    setActiveModal(type);
    if (type === "pushtocard") resetCardForm();
    else if (type === "w9pushtocard") resetW9Form();
    else resetWalletModal();
  };

  const hasAnyW9Data = w9LegalName || w9Street || w9SSN || w9EIN || w9Signature;

  const closeModal = () => {
    if (activeModal === "pushtocard" && ptcStep === "processing") return;
    if (activeModal === "w9pushtocard" && (w9Step === "processing")) return;
    if (activeModal === "pushtocard" && ptcStep === "card-entry" && (cardName || cardNumber || cardExpiry || cardCvv || cardZip)) {
      if (!window.confirm("You have unsaved card data. Are you sure you want to close?")) return;
    }
    if (activeModal === "w9pushtocard" && hasAnyW9Data) {
      if (!window.confirm("Are you sure? Progress will be lost.")) return;
    }
    setActiveModal(null);
  };

  const handleFinalSuccess = () => {
    const oid = String(Math.floor(1000000 + Math.random() * 9000000));
    setFinalOrderId(oid);
    setActiveModal(null);
    setScreen("success");
  };

  const handleWalletTransfer = () => {
    setWalletStep("processing");
    setTimeout(() => setWalletStep("success"), 2000);
  };

  const handlePtcConfirm = () => {
    setPtcStep("processing");
    setTimeout(() => setPtcStep(simulateFailure ? "failure" : "success"), 2500);
  };

  // W-9 flow card confirm
  const handleW9PtcConfirm = () => {
    setW9Step("processing");
    setTimeout(() => setW9Step(simulateFailure ? "ptc-failure" : "ptc-success"), 2500);
  };

  // W-9 OTP handlers
  useEffect(() => {
    if (w9Step !== "otp" || w9OtpCountdown <= 0) return;
    const t = setInterval(() => setW9OtpCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [w9Step, w9OtpCountdown]);

  const w9OtpAllFilled = w9OtpValues.every((v) => v.length === 1);

  const handleW9OtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...w9OtpValues];
    next[idx] = val;
    setW9OtpValues(next);
    if (val && idx < 5) w9OtpRefs.current[idx + 1]?.focus();
  };

  const handleW9OtpKey = (idx, e) => {
    if (e.key === "Backspace" && !w9OtpValues[idx] && idx > 0) w9OtpRefs.current[idx - 1]?.focus();
  };

  // Wallet helpers
  const isPayPal = activeModal === "paypal";
  const walletName = isPayPal ? "PayPal" : "Venmo";
  const walletInputLabel = isPayPal ? "Enter your PayPal email address" : "Enter your Venmo email or username";
  const walletInputPlaceholder = isPayPal ? "you@example.com" : "@username or email";
  const walletInputValid = isPayPal ? walletInput.includes("@") : walletInput.trim().length >= 2;

  // ── Card entry form (reusable for both PTC and W-9) ──
  function renderCardEntryForm({ onContinue, showW9Status = false }) {
    return (
      <>
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <CreditCard className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Push to Card — Instant Payout</h3>
          <p className="text-sm text-gray-500 mt-1">Enter your US debit card details to receive funds instantly</p>
        </div>

        {showW9Status && (
          <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            <ShieldCheck className="w-4 h-4 shrink-0" /> W-9 tax information collected
          </div>
        )}

        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Cardholder Name</label>
          <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} onBlur={() => handleCardBlur("cardName", cardName)}
            placeholder="e.g. Rishabh Kumar"
            className={`w-full px-4 py-3 border-2 rounded-lg text-sm focus:outline-none transition-colors ${
              cardTouched.cardName && cardErrors.cardName ? "border-red-400 focus:border-red-500"
                : cardTouched.cardName && !cardErrors.cardName && cardName ? "border-green-400 focus:border-green-500"
                : "border-gray-200 focus:border-blue-500"
            }`} />
          {cardTouched.cardName && cardErrors.cardName && <p className="text-xs text-red-500 mt-1">{cardErrors.cardName}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Card Number</label>
          <div className="relative">
            <input type="text" value={cardNumber} onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))} onBlur={() => handleCardBlur("cardNumber", cardNumber)}
              placeholder="1234 5678 9012 3456" maxLength={19}
              className={`w-full px-4 py-3 pr-14 border-2 rounded-lg text-sm focus:outline-none transition-colors font-mono ${
                cardTouched.cardNumber && cardErrors.cardNumber ? "border-red-400 focus:border-red-500"
                  : cardTouched.cardNumber && !cardErrors.cardNumber && cardDigits.length >= 15 ? "border-green-400 focus:border-green-500"
                  : "border-gray-200 focus:border-blue-500"
              }`} />
            <div className="absolute right-3 top-1/2 -translate-y-1/2"><CardBrandBadge brand={cardBrand} size="w-9 h-6" /></div>
          </div>
          {cardTouched.cardNumber && cardErrors.cardNumber && <p className="text-xs text-red-500 mt-1">{cardErrors.cardNumber}</p>}
        </div>

        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Expiry Date</label>
            <input type="text" value={cardExpiry} onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))} onBlur={() => handleCardBlur("cardExpiry", cardExpiry)}
              placeholder="MM/YY" maxLength={5}
              className={`w-full px-4 py-3 border-2 rounded-lg text-sm focus:outline-none transition-colors font-mono ${
                cardTouched.cardExpiry && cardErrors.cardExpiry ? "border-red-400 focus:border-red-500"
                  : cardTouched.cardExpiry && !cardErrors.cardExpiry && cardExpiry.replace(/\D/g, "").length === 4 ? "border-green-400 focus:border-green-500"
                  : "border-gray-200 focus:border-blue-500"
              }`} />
            {cardTouched.cardExpiry && cardErrors.cardExpiry && <p className="text-xs text-red-500 mt-1">{cardErrors.cardExpiry}</p>}
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">CVV</label>
            <input type="password" value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))} onBlur={() => handleCardBlur("cardCvv", cardCvv)}
              placeholder="***" maxLength={4}
              className={`w-full px-4 py-3 border-2 rounded-lg text-sm focus:outline-none transition-colors ${
                cardTouched.cardCvv && cardErrors.cardCvv ? "border-red-400 focus:border-red-500"
                  : cardTouched.cardCvv && !cardErrors.cardCvv && cardCvv.length >= 3 ? "border-green-400 focus:border-green-500"
                  : "border-gray-200 focus:border-blue-500"
              }`} />
            {cardTouched.cardCvv && cardErrors.cardCvv && <p className="text-xs text-red-500 mt-1">{cardErrors.cardCvv}</p>}
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Billing ZIP Code</label>
          <input type="text" value={cardZip} onChange={(e) => setCardZip(e.target.value.replace(/\D/g, "").slice(0, 5))} onBlur={() => handleCardBlur("cardZip", cardZip)}
            placeholder="10001" maxLength={5}
            className={`w-full px-4 py-3 border-2 rounded-lg text-sm focus:outline-none transition-colors font-mono ${
              cardTouched.cardZip && cardErrors.cardZip ? "border-red-400 focus:border-red-500"
                : cardTouched.cardZip && !cardErrors.cardZip && cardZip.length === 5 ? "border-green-400 focus:border-green-500"
                : "border-gray-200 focus:border-blue-500"
            }`} />
          {cardTouched.cardZip && cardErrors.cardZip && <p className="text-xs text-red-500 mt-1">{cardErrors.cardZip}</p>}
        </div>

        <div className="flex items-center justify-center gap-3 mb-5 py-3 bg-gray-50 rounded-lg">
          <span className="text-xs text-gray-500">Supported Networks</span>
          <VisaIcon className="w-10 h-6" /><MastercardIcon className="w-10 h-6" />
        </div>

        <button onClick={onContinue} disabled={!isCardFormValid}
          className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer border-0">
          Continue <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-gray-400">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Your card details are encrypted and processed securely via our PCI-DSS compliant payment partner. Card details are not stored.</span>
        </div>
      </>
    );
  }

  // ── Review & confirm (reusable) ──
  function renderReviewConfirm({ onConfirm, onBack, showW9Status = false }) {
    return (
      <>
        <h3 className="text-lg font-semibold text-gray-900 text-center mb-6">Review & Confirm</h3>
        <div className="bg-gray-50 rounded-xl p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Card</span>
            <div className="flex items-center gap-2">
              <CardBrandBadge brand={cardBrand} size="w-8 h-5" />
              <span className="text-sm font-mono font-medium text-gray-800">{"\u2022\u2022\u2022\u2022"}{last4}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Brand</span>
            <span className="text-sm font-medium text-gray-800 capitalize">{cardBrand || "Card"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Cardholder</span>
            <span className="text-sm font-medium text-gray-800">{cardName}</span>
          </div>
          {showW9Status && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">W-9 Status</span>
              <span className="text-sm font-medium text-green-600 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Tax information collected</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Payout Amount</span>
            <span className="text-xl font-extrabold text-gray-900">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Estimated Arrival</span>
            <span className="text-sm font-medium text-green-600">Instant (typically under 30 min)</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
          By confirming, you authorize {CONFIG.companyName} to push {formatAmount(CONFIG.rewardAmount, CONFIG.currency)} to your debit card via our payment partner. This transaction is non-reversible.
        </p>
        <label className="flex items-center gap-2 mb-4 text-xs text-gray-400 cursor-pointer select-none">
          <input type="checkbox" checked={simulateFailure} onChange={(e) => setSimulateFailure(e.target.checked)} className="rounded" />
          Simulate failure (demo only)
        </label>
        <button onClick={onConfirm} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">
          Confirm & Transfer
        </button>
        <button onClick={onBack} className="w-full mt-3 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 cursor-pointer bg-transparent border-0">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to edit card
        </button>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // SCREEN 1: REWARD LANDING (Outlook-style email)
  // ═══════════════════════════════════════════════════════════════
  if (screen === "landing") {
    return (
      <div className="min-h-screen bg-[#f3f2f1] flex flex-col" style={{ fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif" }}>
        <div className="bg-[#f3f2f1] border-b border-[#edebe9] px-4 py-1.5 flex items-center gap-1">
          {[
            { icon: "M14 4L2 4M2 4L2 12L14 12L14 4M2 4L8 9L14 4", label: "Reply" },
            { icon: "M14 4L2 4M2 4L2 12L14 12L14 4M2 4L8 9L14 4", label: "Reply All" },
            { icon: "M2 12L14 12M14 12L14 4L2 4L2 12M14 12L8 7L2 12", label: "Forward" },
          ].map(({ icon, label }) => (
            <button key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-transparent border-0 text-[13px] text-[#323130] rounded hover:bg-[#e1dfdd] cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#323130" strokeWidth="1.2"><path d={icon} /></svg>
              {label}
            </button>
          ))}
          <div className="w-px h-5 bg-[#d2d0ce] mx-1" />
          <button className="inline-flex items-center px-2 py-1.5 bg-transparent border-0 text-[#323130] rounded hover:bg-[#e1dfdd] cursor-pointer">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#323130" strokeWidth="1.2"><circle cx="3" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="13" cy="8" r="1.2"/></svg>
          </button>
        </div>
        <div className="bg-white px-7 pt-5 pb-4 border-b border-[#edebe9]">
          <h1 className="text-xl font-semibold text-[#323130] mb-3.5">You've received a reward from Xoxoday!</h1>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0078d4] text-white flex items-center justify-center text-base font-semibold shrink-0">X</div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[#323130]">Xoxoday Rewards <span className="font-normal text-[#605e5c]">&lt;{CONFIG.senderEmail}&gt;</span></div>
              <div className="text-xs text-[#a19f9d] mt-0.5">To: {CONFIG.recipientName} &lt;rishabh@xoxoday.com&gt;</div>
            </div>
            <div className="text-xs text-[#a19f9d] whitespace-nowrap">Mon 4/14/2026 10:30 AM</div>
          </div>
        </div>
        <div className="bg-white flex-1 px-7 py-8">
          <div className="max-w-[560px] mx-auto">
            <div className="text-center mb-7"><img src={XOXODAY_LOGO} alt="Xoxoday" className="h-8 inline-block" /></div>
            <div className="text-center mb-2">
              <h2 className="text-3xl font-bold text-gray-800 mb-2.5"><span className="text-[#5b8c7e]">Congratulations</span>!</h2>
              <p className="text-[15px] text-gray-600">Hi <strong className="text-gray-800">{CONFIG.recipientName}</strong>,</p>
              <p className="text-[15px] text-gray-600"><span className="text-[#5b8c7e]">Congratulations</span>! You have received a reward.</p>
            </div>
            <div className="bg-[#fafafa] border border-[#ececec] rounded-2xl my-7 max-w-[380px] mx-auto py-9 px-7 text-center">
              <div className="text-sm text-gray-500 mb-1.5">Reward Link worth</div>
              <div className="text-[40px] font-extrabold text-gray-900 mb-6">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</div>
              <button onClick={() => setScreen("catalog")} className="inline-block bg-[#4361ee] hover:bg-[#3651d4] text-white text-[17px] font-semibold py-3.5 px-14 rounded-lg transition-colors cursor-pointer border-0">Redeem now</button>
              <div className="text-xs text-gray-400 mt-3.5">Expires on {CONFIG.expiryDate}</div>
            </div>
            <div className="text-center pt-5 border-t border-[#ececec] mt-6">
              <p className="text-sm text-gray-500 mb-3">Need help? <a href="#" className="text-[#4361ee] no-underline">Chat with us</a> for instant support!</p>
              <div className="text-xs text-gray-400 space-x-5">
                <a href="#" className="text-gray-500 no-underline hover:text-gray-700">How to use</a>
                <a href="#" className="text-gray-500 no-underline hover:text-gray-700">Terms & Conditions</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // SCREEN: FINAL SUCCESS
  // ═══════════════════════════════════════════════════════════════
  if (screen === "success") {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-start justify-between px-6 py-5 bg-gray-50 border-b border-gray-200">
          <img src={XOXODAY_LOGO} alt="Xoxoday" className="h-8 mt-2" /><RewardBadge />
        </div>
        <div className="max-w-xl mx-auto mt-16 bg-white rounded-2xl p-12 text-center shadow-sm">
          <SuccessCheckmark />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Funds transferred successfully!</h2>
          <p className="text-sm text-gray-500 mb-1">Transaction Reference ID: <strong>{finalOrderId}</strong></p>
          <p className="text-sm text-gray-400">{formatAmount(CONFIG.rewardAmount, CONFIG.currency).replace(' ', ' ')} has been pushed to your card. You will receive a confirmation via email shortly.</p>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // SCREEN: PAYOUT OPTIONS CATALOG
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex items-start justify-between px-6 py-5 bg-gray-50 border-b border-gray-200">
        <img src={XOXODAY_LOGO} alt="Xoxoday" className="h-8 mt-2" /><RewardBadge />
      </div>

      {/* Payout option cards */}
      <div className="flex justify-center gap-7 flex-wrap px-6 py-14">
        {/* 1. Push to Card */}
        <button onClick={() => openModal("pushtocard")} className="bg-white rounded-xl w-60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 text-center overflow-hidden cursor-pointer border-0 p-0 ring-2 ring-blue-500 ring-offset-2">
          <div className="h-44 overflow-hidden"><PushToCardLogo className="w-full h-full" card /></div>
          <div className="py-4 px-4 border-t border-gray-100 text-sm font-medium text-gray-800">Instant to your debit card</div>
        </button>

        {/* 2. PayPal */}
        <button onClick={() => openModal("paypal")} className="bg-white rounded-xl w-60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 text-center overflow-hidden cursor-pointer border-0 p-0">
          <div className="h-44 overflow-hidden"><PayPalLogo className="w-full h-full" card /></div>
          <div className="py-4 px-4 border-t border-gray-100 text-sm font-medium text-gray-800">Transfer to PayPal</div>
        </button>

        {/* 3. Venmo */}
        <button onClick={() => openModal("venmo")} className="bg-white rounded-xl w-60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 text-center overflow-hidden cursor-pointer border-0 p-0">
          <div className="h-44 overflow-hidden"><VenmoLogo className="w-full h-full" card /></div>
          <div className="py-4 px-4 border-t border-gray-100 text-sm font-medium text-gray-800">Transfer to Venmo</div>
        </button>

        {/* 4. Push to Card (W-9) */}
        <button onClick={() => openModal("w9pushtocard")} className="bg-white rounded-xl w-60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 text-center overflow-hidden cursor-pointer border-0 p-0 relative">
          {/* Compliant badge */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
            <Shield className="w-3 h-3" /> Compliant
          </div>
          <div className="h-44 overflow-hidden"><W9CardLogo className="w-full h-full" /></div>
          <div className="py-4 px-4 border-t border-gray-100">
            <div className="text-sm font-medium text-gray-800">Push to Card</div>
            <div className="text-xs text-gray-500">Tax compliant instant payout</div>
          </div>
        </button>
      </div>

      {/* ─── PayPal / Venmo Modal ─────────────────────────────── */}
      <Modal open={activeModal === "paypal" || activeModal === "venmo"} onClose={closeModal}>
        {walletStep === "info" && (
          <div>
            <div className="p-8 flex gap-5 items-start">
              <div className="w-[90px] h-[90px] rounded-xl overflow-hidden shrink-0">
                {isPayPal ? <PayPalLogo className="w-full h-full" /> : <VenmoLogo className="w-full h-full" />}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{walletName} Transfer</h3>
                <div className="text-sm text-blue-600 mb-2">12 months validity</div>
                <div className="text-2xl font-extrabold text-gray-900 mb-2">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</div>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {isPayPal
                    ? "Proceed with OTP verification and paypal email address in the next step to receive the payment."
                    : "Proceed with OTP verification and venmo user name in the next step to receive the payment."}
                </p>
              </div>
            </div>
            <div className="h-px bg-gray-200 mx-8" />
            <div className="p-8 text-center">
              <p className="text-sm text-gray-600 mb-4">To collect your voucher, please verify your email address <strong className="text-gray-900">{CONFIG.recipientEmail}</strong> using OTP.</p>
              <button onClick={() => { setOtpCountdown(60); setWalletStep("otp"); }} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 rounded-lg transition-colors cursor-pointer border-0">Send OTP</button>
              <div className="text-xs text-gray-400 mt-4 space-x-4"><a href="#" className="hover:text-gray-600">Terms & conditions</a><span>|</span><a href="#" className="hover:text-gray-600">How to use</a></div>
            </div>
          </div>
        )}
        {walletStep === "otp" && <OtpVerifyScreen onBack={() => setWalletStep("info")} onVerified={() => setWalletStep("input")} countdown={otpCountdown} setCountdown={setOtpCountdown} />}
        {walletStep === "input" && (
          <div className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">{isPayPal ? <PayPalLogo className="w-full h-full" /> : <VenmoLogo className="w-full h-full" />}</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{walletName} Transfer</h3>
                <p className="text-sm text-gray-500">Send {formatAmount(CONFIG.rewardAmount, CONFIG.currency)} to your {walletName} account</p>
              </div>
            </div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{walletInputLabel}</label>
            <input type={isPayPal ? "email" : "text"} value={walletInput} onChange={(e) => setWalletInput(e.target.value)} placeholder={walletInputPlaceholder} className={inputCls} />
            <button onClick={() => {
              if (isPayPal) {
                // PayPal: verify PayPal email via OTP before transfer
                setOtpCountdown(60);
                setWalletStep("input-otp");
              } else {
                handleWalletTransfer();
              }
            }} disabled={!walletInputValid} className="w-full mt-6 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">
              {isPayPal ? "Verify & Continue" : `Transfer ${formatAmount(CONFIG.rewardAmount, CONFIG.currency)}`}
            </button>
            <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-gray-400"><Lock className="w-3.5 h-3.5" /><span>Your information is encrypted and processed securely.</span></div>
          </div>
        )}
        {/* PayPal: OTP on the PayPal email they entered */}
        {walletStep === "input-otp" && (
          <OtpVerifyScreen
            onBack={() => setWalletStep("input")}
            onVerified={handleWalletTransfer}
            countdown={otpCountdown}
            setCountdown={setOtpCountdown}
            buttonLabel={`Transfer ${formatAmount(CONFIG.rewardAmount, CONFIG.currency)}`}
            otpEmail={walletInput}
          />
        )}
        {walletStep === "processing" && <div className="p-8"><ProcessingAnimation /></div>}
        {walletStep === "success" && (
          <div className="p-8">
            <div className="text-center mb-6"><div className="w-24 h-24 mx-auto mb-4 rounded-xl overflow-hidden">{isPayPal ? <PayPalLogo className="w-full h-full" /> : <VenmoLogo className="w-full h-full" />}</div></div>
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center mb-6">
              <h3 className="text-lg font-bold text-green-700 mb-2">Transfer Successful!</h3>
              <p className="text-sm text-gray-600">Your {formatAmount(CONFIG.rewardAmount, CONFIG.currency)} has been sent to your {walletName} account.</p>
            </div>
            <p className="text-xs text-gray-400 text-center mb-4">It may take a few minutes to appear in your {walletName} balance.</p>
            <button onClick={handleFinalSuccess} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Done</button>
          </div>
        )}
      </Modal>

      {/* ─── Push to Card Modal ───────────────────────────────── */}
      <Modal open={activeModal === "pushtocard"} onClose={closeModal}>
        {/* Info screen with OTP prompt */}
        {ptcStep === "info" && (
          <div>
            <div className="p-8 flex gap-5 items-start">
              <div className="w-[90px] h-[90px] rounded-xl overflow-hidden shrink-0">
                <PushToCardLogo className="w-full h-full" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Push to Debit Card</h3>
                <div className="text-sm text-blue-600 mb-2">Instant payout</div>
                <div className="text-2xl font-extrabold text-gray-900 mb-2">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</div>
                <p className="text-sm text-gray-500 leading-relaxed">Proceed with OTP verification and enter card details in the next step to receive the payment.</p>
              </div>
            </div>
            <div className="h-px bg-gray-200 mx-8" />
            <div className="p-8 text-center">
              <p className="text-sm text-gray-600 mb-4">To continue, please verify your email address <strong className="text-gray-900">{CONFIG.recipientEmail}</strong> using OTP.</p>
              <button onClick={() => { setOtpCountdown(60); setPtcStep("otp"); }} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 rounded-lg transition-colors cursor-pointer border-0">Send OTP</button>
              <div className="text-xs text-gray-400 mt-4 space-x-4"><a href="#" className="hover:text-gray-600">Terms & conditions</a><span>|</span><a href="#" className="hover:text-gray-600">How to use</a></div>
            </div>
          </div>
        )}
        {/* OTP verification */}
        {ptcStep === "otp" && (
          <OtpVerifyScreen
            onBack={() => setPtcStep("info")}
            onVerified={() => setPtcStep("card-entry")}
            countdown={otpCountdown}
            setCountdown={setOtpCountdown}
            buttonLabel="Verify & Continue"
          />
        )}
        {/* Card entry and beyond */}
        {(ptcStep === "card-entry" || ptcStep === "review" || ptcStep === "processing" || ptcStep === "success" || ptcStep === "failure") && (
          <div className="p-8">
            {ptcStep === "card-entry" && renderCardEntryForm({ onContinue: () => setPtcStep("review") })}
            {ptcStep === "review" && renderReviewConfirm({ onConfirm: handlePtcConfirm, onBack: () => setPtcStep("card-entry") })}
            {ptcStep === "processing" && <ProcessingAnimation />}
            {ptcStep === "success" && (
              <>
                <SuccessCheckmark />
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Payout Successful!</h3>
                  <p className="text-sm text-gray-600 mb-3"><span className="font-bold text-blue-600 text-lg">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</span> has been sent to your card ending in <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-800 font-semibold">{last4}</span></p>
                  <p className="text-xs text-gray-400 mb-1">Transaction Reference: {txnRef.current}</p>
                  <p className="text-xs text-gray-400 mb-6">Funds typically arrive within 30 minutes</p>
                  <button onClick={handleFinalSuccess} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Done</button>
                </div>
              </>
            )}
            {ptcStep === "failure" && (
              <>
                <div className="flex items-center justify-center mb-6"><div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center"><AlertCircle className="w-10 h-10 text-red-500" /></div></div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Payout Failed</h3>
                  <p className="text-sm text-gray-500 mb-6 leading-relaxed">We couldn't process the payment to your card. This could be because the card doesn't support push payments, or there was a temporary network issue.</p>
                  <button onClick={() => setPtcStep("review")} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3.5 rounded-lg transition-colors mb-3 cursor-pointer border-0">Try Again</button>
                  <button onClick={closeModal} className="w-full text-sm text-gray-500 hover:text-gray-700 cursor-pointer bg-transparent border-0 py-2">Use a different method</button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* ─── W-9 Push to Card Modal (NO progress bar) ─────────── */}
      <Modal open={activeModal === "w9pushtocard"} onClose={closeModal} wide>
        {/* PHASE 1: Info screen (same layout as other modals) */}
        {w9Step === "email" && (
          <div>
            <div className="p-8 flex gap-5 items-start">
              <div className="w-[90px] h-[90px] rounded-xl overflow-hidden shrink-0">
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <ShieldCheck className="w-10 h-10 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Tax Compliant Push to Card</h3>
                <div className="text-sm text-blue-600 mb-2">W-9 + Instant payout</div>
                <div className="text-2xl font-extrabold text-gray-900 mb-2">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</div>
                <p className="text-sm text-gray-500 leading-relaxed">Proceed with OTP verification and enter card details in the next step to receive the payment.</p>
              </div>
            </div>
            <div className="h-px bg-gray-200 mx-8" />
            <div className="p-8 text-center">
              <p className="text-sm text-gray-600 mb-4">To continue, please verify your email address <strong className="text-gray-900">{CONFIG.recipientEmail}</strong> using OTP.</p>
              <button onClick={() => { setW9OtpCountdown(30); setW9Step("otp"); }}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-4 rounded-lg transition-colors cursor-pointer border-0">Send OTP</button>
              <div className="text-xs text-gray-400 mt-4 space-x-4"><a href="#" className="hover:text-gray-600">Terms & conditions</a><span>|</span><a href="#" className="hover:text-gray-600">How to use</a></div>
            </div>
          </div>
        )}

        {/* PHASE 1b: OTP Entry (same style as shared OtpVerifyScreen) */}
        {w9Step === "otp" && (
          <div className="p-8 text-center">
            <div className="flex items-center gap-3 mb-2 text-left">
              <button onClick={() => setW9Step("email")} className="text-gray-600 hover:text-gray-900 cursor-pointer bg-transparent border-0">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-lg font-semibold text-gray-900">Verify your email address</h3>
            </div>
            <p className="text-sm text-blue-600 mb-7 text-left pl-8">
              Enter the OTP we just sent to the email address {CONFIG.recipientEmail}
            </p>
            <div className="flex justify-center gap-3 mb-4">
              {w9OtpValues.map((v, i) => (
                <input key={i} ref={(el) => (w9OtpRefs.current[i] = el)} type="text" inputMode="numeric" maxLength={1}
                  value={v} onChange={(e) => handleW9OtpChange(i, e.target.value)} onKeyDown={(e) => handleW9OtpKey(i, e)}
                  className={`w-13 h-14 border-2 rounded-lg text-center text-xl font-semibold outline-none transition-colors ${v ? "border-pink-500" : "border-gray-200"} focus:border-pink-500`}
                />
              ))}
            </div>
            <p className="text-sm text-blue-600 mb-6">
              {w9OtpCountdown > 0 ? `Resend OTP in ${w9OtpCountdown} second(s)` : (
                <button onClick={() => { setW9OtpCountdown(30); setW9OtpValues(Array(6).fill("")); }} className="text-blue-600 underline cursor-pointer bg-transparent border-0 text-sm">Resend OTP</button>
              )}
            </p>
            <button onClick={() => { if (w9OtpAllFilled) { setW9Step("otp-success"); setTimeout(() => setW9Step("us-person"), 1200); } }} disabled={!w9OtpAllFilled}
              className={`w-full font-semibold py-4 rounded-lg transition-colors cursor-pointer text-white border-0 ${w9OtpAllFilled ? "bg-gray-900 hover:bg-gray-800" : "bg-gray-400 cursor-not-allowed"}`}>Verify & Continue</button>
            <p className="text-xs text-gray-400 mt-3">Cancellation is not applicable once this voucher is issued.</p>
            <div className="text-xs text-gray-400 mt-3 space-x-4">
              <a href="#" className="hover:text-gray-600">Terms & conditions</a><span>|</span><a href="#" className="hover:text-gray-600">How to use</a>
            </div>
          </div>
        )}

        {/* OTP success flash */}
        {w9Step === "otp-success" && (
          <div className="p-8 py-16 text-center">
            <SuccessCheckmark />
            <p className="text-sm font-semibold text-green-600">Email verified successfully!</p>
          </div>
        )}

        {/* Remaining W-9 steps in padded container */}
        {!["email", "otp", "otp-success"].includes(w9Step) && (
          <div className="p-6 sm:p-8">
            {/* PHASE 2: US Person Determination */}
            {w9Step === "us-person" && (
              <>
                <div className="text-center mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Tax Information Required</h3>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{CONFIG.companyName} is required to collect tax information from recipients who have received rewards exceeding the IRS reporting threshold.</p>
                </div>
                <div className="space-y-3 my-6">
                  <button onClick={() => setW9USPerson(true)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-colors cursor-pointer bg-white ${w9USPerson === true ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${w9USPerson === true ? "border-blue-500" : "border-gray-300"}`}>
                        {w9USPerson === true && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                      </div>
                      <span className="font-medium text-gray-900">Yes, I am a US person</span>
                    </div>
                  </button>
                  <button onClick={() => setW9USPerson(false)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-colors cursor-pointer bg-white ${w9USPerson === false ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${w9USPerson === false ? "border-blue-500" : "border-gray-300"}`}>
                        {w9USPerson === false && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                      </div>
                      <span className="font-medium text-gray-900">No, I am not a US person</span>
                    </div>
                  </button>
                </div>
                <p className="text-xs text-gray-400 mb-6">A US person includes US citizens, US resident aliens, and certain US entities.</p>
                <button onClick={() => {
                  if (w9USPerson === true) {
                    setW9Step("w9-address");
                  } else {
                    // Non-US: skip directly to card entry (no interstitial)
                    resetCardForm();
                    setW9Step("card-entry");
                  }
                }} disabled={w9USPerson === null}
                  className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Continue</button>
              </>
            )}

            {/* PHASE 3a: W-9 Personal & Address */}
            {w9Step === "w9-address" && (
              <>
                <div className="text-sm font-bold text-gray-700 mb-3 pb-2 border-b border-gray-100">Taxpayer Information</div>
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Name (as shown on your income tax return)</label>
                  <input type="text" value={w9LegalName} onChange={(e) => setW9LegalName(e.target.value)} placeholder="e.g. Rishabh Kumar" className={inputCls} />
                </div>
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Business name / disregarded entity name <span className="text-gray-400 font-normal">(optional)</span></label>
                  <input type="text" value={w9BusinessName} onChange={(e) => setW9BusinessName(e.target.value)} placeholder="If applicable" className={inputCls} />
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Federal Tax Classification</label>
                  <select value={w9TaxClass} onChange={(e) => setW9TaxClass(e.target.value)} className={selectCls}>
                    {TAX_CLASSIFICATIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="text-sm font-bold text-gray-700 mb-3 mt-5 pb-2 border-b border-gray-100">Address</div>
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Address (number, street, apt. or suite no.)</label>
                  <input type="text" value={w9Street} onChange={(e) => setW9Street(e.target.value)} placeholder="e.g. 350 Fifth Avenue, Suite 3300" className={inputCls} />
                </div>
                <div className="flex gap-3 mb-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
                    <input type="text" value={w9City} onChange={(e) => setW9City(e.target.value)} placeholder="e.g. New York" className={inputCls} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
                    <select value={w9State} onChange={(e) => setW9State(e.target.value)} className={selectCls}>
                      <option value="">Select state</option>
                      {US_STATES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">ZIP Code</label>
                  <input type="text" value={w9Zip} onChange={(e) => setW9Zip(e.target.value.replace(/\D/g, "").slice(0, 5))} placeholder="10001" maxLength={5} className={inputCls} />
                </div>

                <button onClick={() => setW9Step("w9-tin")} disabled={!isW9AddressValid}
                  className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Continue</button>
              </>
            )}

            {/* PHASE 3b: TIN & Certification */}
            {w9Step === "w9-tin" && (
              <>
                <div className="text-sm font-bold text-gray-700 mb-3 pb-2 border-b border-gray-100">Taxpayer Identification Number</div>
                <div className="flex gap-2 mb-4">
                  {["ssn", "ein"].map((type) => (
                    <button key={type} onClick={() => setW9TinType(type)}
                      className={`flex-1 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer border-2 ${w9TinType === type ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"}`}>
                      {type.toUpperCase()}
                    </button>
                  ))}
                </div>

                {w9TinType === "ssn" ? (
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Social Security Number</label>
                    <input type="text" value={w9SSNMasked ? maskSSN(w9SSN) : w9SSN}
                      onChange={(e) => { setW9SSNMasked(false); setW9SSN(formatSSN(e.target.value)); }}
                      onBlur={() => w9SSN.replace(/\D/g, "").length >= 4 && setW9SSNMasked(true)}
                      onFocus={() => setW9SSNMasked(false)}
                      placeholder="XXX-XX-XXXX" maxLength={11} className={`${inputCls} font-mono`} />
                  </div>
                ) : (
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Employer Identification Number</label>
                    <input type="text" value={w9EIN} onChange={(e) => setW9EIN(formatEIN(e.target.value))} placeholder="XX-XXXXXXX" maxLength={10} className={`${inputCls} font-mono`} />
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
                  <Lock className="w-3.5 h-3.5 shrink-0" /><span>Your TIN is encrypted using AES-256 and transmitted securely.</span>
                </div>

                <div className="text-sm font-bold text-gray-700 mb-3 pb-2 border-b border-gray-100">Certification</div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 text-xs text-gray-600 leading-relaxed">
                  <p className="font-semibold mb-2">Under penalties of perjury, I certify that:</p>
                  <ol className="list-decimal pl-4 space-y-1">
                    <li>The number shown on this form is my correct taxpayer identification number;</li>
                    <li>I am not subject to backup withholding;</li>
                    <li>I am a U.S. citizen or other U.S. person; and</li>
                    <li>The FATCA code(s) entered on this form (if any) indicating that I am exempt from FATCA reporting is correct.</li>
                  </ol>
                </div>

                <label className="flex items-start gap-2 mb-4 cursor-pointer select-none">
                  <input type="checkbox" checked={w9CertChecked} onChange={(e) => setW9CertChecked(e.target.checked)} className="rounded mt-0.5" />
                  <span className="text-sm text-gray-700">I have read and agree to the certification above</span>
                </label>

                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Type your full legal name as electronic signature</label>
                  <input type="text" value={w9Signature} onChange={(e) => setW9Signature(e.target.value)} placeholder="e.g. Rishabh Kumar" className={inputCls} />
                </div>

                <p className="text-xs text-gray-400 mb-4">Date: {todayFormatted()}</p>

                <label className="flex items-start gap-2 mb-5 cursor-pointer select-none">
                  <input type="checkbox" checked={w9Consent1099} onChange={(e) => setW9Consent1099(e.target.checked)} className="rounded mt-0.5" />
                  <span className="text-xs text-gray-500">I consent to receive 1099 tax forms electronically</span>
                </label>

                <button onClick={() => { setW9Step("w9-success"); setTimeout(() => { resetCardForm(w9LegalName, w9Zip); setW9Step("card-entry"); }, 2000); }} disabled={!isW9TinValid}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Submit W-9</button>

                <button onClick={() => setW9Step("w9-address")} className="w-full mt-3 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 cursor-pointer bg-transparent border-0">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </>
            )}

            {/* W-9 Success interstitial */}
            {w9Step === "w9-success" && (
              <div className="py-10 text-center">
                <SuccessCheckmark />
                <h3 className="text-lg font-bold text-gray-900 mb-2">W-9 Submitted Successfully</h3>
                <p className="text-sm text-gray-500 mb-4">Your tax information has been securely recorded.</p>
                <div className="bg-gray-50 rounded-lg p-4 inline-block text-left text-sm space-y-1">
                  <p><span className="text-gray-500">Name:</span> <span className="font-medium text-gray-800">{w9LegalName}</span></p>
                  <p><span className="text-gray-500">Classification:</span> <span className="font-medium text-gray-800">{w9TaxClass}</span></p>
                  <p><span className="text-gray-500">TIN ending in:</span> <span className="font-mono font-medium text-gray-800">{"\u2022\u2022\u2022\u2022"}{w9TinDigits.slice(-4)}</span></p>
                </div>
              </div>
            )}

            {/* PHASE 4: Card Entry (reuse) */}
            {w9Step === "card-entry" && renderCardEntryForm({ onContinue: () => setW9Step("review"), showW9Status: w9USPerson === true })}

            {/* PHASE 4: Review */}
            {w9Step === "review" && renderReviewConfirm({ onConfirm: handleW9PtcConfirm, onBack: () => setW9Step("card-entry"), showW9Status: w9USPerson === true })}

            {/* PHASE 4: Processing */}
            {w9Step === "processing" && <ProcessingAnimation />}

            {/* PHASE 4: Success */}
            {w9Step === "ptc-success" && (
              <>
                <SuccessCheckmark />
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Payout Successful!</h3>
                  <p className="text-sm text-gray-600 mb-3"><span className="font-bold text-blue-600 text-lg">{formatAmount(CONFIG.rewardAmount, CONFIG.currency)}</span> has been sent to your card ending in <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-800 font-semibold">{last4}</span></p>
                  <p className="text-xs text-gray-400 mb-1">Transaction Reference: {txnRef.current}</p>
                  <p className="text-xs text-gray-400 mb-6">Funds typically arrive within 30 minutes</p>
                  <button onClick={handleFinalSuccess} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3.5 rounded-lg transition-colors cursor-pointer border-0">Done</button>
                </div>
              </>
            )}

            {/* PHASE 4: Failure */}
            {w9Step === "ptc-failure" && (
              <>
                <div className="flex items-center justify-center mb-6"><div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center"><AlertCircle className="w-10 h-10 text-red-500" /></div></div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Payout Failed</h3>
                  <p className="text-sm text-gray-500 mb-6 leading-relaxed">We couldn't process the payment to your card. This could be because the card doesn't support push payments, or there was a temporary network issue.</p>
                  <button onClick={() => setW9Step("review")} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3.5 rounded-lg transition-colors mb-3 cursor-pointer border-0">Try Again</button>
                  <button onClick={closeModal} className="w-full text-sm text-gray-500 hover:text-gray-700 cursor-pointer bg-transparent border-0 py-2">Use a different method</button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Global keyframe styles */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes scaleIn { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  );
}
