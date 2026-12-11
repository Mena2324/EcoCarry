import React, { useState, useEffect } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { useTheme } from '../context/ThemeContext';
import {
  Leaf,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
  ArrowRight,
  UserPlus,
  LogIn,
  KeyRound,
  AlertCircle,
  RefreshCw,
  Sun,
  Moon,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const LoginView: React.FC = () => {
  const {
    loginWithGoogle,
    loginWithEmailPassword,
    registerWithEmailPassword,
    sendPasswordReset,
    verifyResetCode,
    completePasswordReset,
    setIsPrivacyNoticeOpen,
  } = useGreenBag();
  const { isDark, toggleTheme } = useTheme();

  // Mode: Sign In vs Create Account
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState('School of Technology & AI');
  const [showPassword, setShowPassword] = useState(false);
  const [ecoPledgeAccepted, setEcoPledgeAccepted] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSubmitted, setResetSubmitted] = useState(false);
  const [resetOobCode, setResetOobCode] = useState<string | null>(null);
  const [resetOobEmail, setResetOobEmail] = useState<string>('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordResetCompleted, setPasswordResetCompleted] = useState(false);

  // Detect Firebase password reset link parameters (?mode=resetPassword&oobCode=...) if returned to app
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const code = params.get('oobCode');
    if (mode === 'resetPassword' && code) {
      setIsForgotPasswordOpen(true);
      setIsLoading(true);
      verifyResetCode(code)
        .then((accountEmail) => {
          setResetOobCode(code);
          setResetOobEmail(accountEmail);
          setEmail(accountEmail);
          setErrorMessage(null);
        })
        .catch((err: any) => {
          setErrorMessage(err?.message || 'Password reset link is invalid or expired.');
          setResetOobCode(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, []);

  const faculties = [
    'School of Technology & AI',
    'Faculty of Business & Management',
    'School of Design & Creative Arts',
    'Faculty of Engineering',
    'APU Sustainability Office & Staff',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (authMode === 'register') {
      if (!fullName.trim()) {
        setErrorMessage('Please enter your full student name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Please enter a valid university email address.');
        return;
      }
      if (!password || password.length < 6) {
        setErrorMessage('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }
      if (!ecoPledgeAccepted) {
        setErrorMessage('Please accept the campus reusable pledge to proceed.');
        return;
      }

      setIsLoading(true);
      try {
        await registerWithEmailPassword(email.trim(), password, fullName.trim(), selectedFaculty);
      } catch (err: any) {
        setErrorMessage(err.message || 'Registration failed. Please check your credentials.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Sign In mode
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your account password.');
      return;
    }

    setIsLoading(true);
    try {
      await loginWithEmailPassword(email.trim(), password);
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const openForgotPassword = () => {
    setErrorMessage(null);
    setResetSubmitted(false);
    setPasswordResetCompleted(false);
    setResetEmail((prev) => prev || email.trim());
    setIsForgotPasswordOpen(true);
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const targetEmail = resetEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMessage('Please provide a valid email to receive the reset link.');
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordReset(targetEmail);
      setResetSubmitted(true);
    } catch (err: any) {
      setResetSubmitted(false);
      setErrorMessage(err?.message || 'Could not send reset email. Please verify your email address.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!resetOobCode) return;
    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      await completePasswordReset(resetOobCode, newPassword);
      setPasswordResetCompleted(true);
      setResetOobCode(null);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('mode');
        url.searchParams.delete('oobCode');
        window.history.replaceState({}, '', url.toString());
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not update password. Please request a new reset email.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Google sign-in failed. You can also sign in or create an account with Email & Password below.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85dvh] flex flex-col justify-between py-3 sm:py-6 px-1">
      <div className="space-y-5">
        {/* Top-right Theme Toggle */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/60 dark:border-[#2E4238] text-[#16201B] dark:text-[#F6F1E7] text-xs font-bold hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] transition-colors shadow-tactile-sm"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#F2C14E]" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#1F5C3F]" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        {/* Brand Header (Rainforest #1F5C3F + Light sage #C3D8C9 — NEVER Pandan inside logo) */}
        <div className="text-center pt-1">
          <div className="w-16 h-16 rounded-[22px] bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center mx-auto mb-3 shadow-tactile-md ring-4 ring-[#C3D8C9]/65 dark:ring-[#174A32]">
            <Leaf className="w-8 h-8 text-[#C3D8C9]" />
          </div>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <h1 className="text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">EcoCarry</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#2E7050]/45 text-[#1F5C3F] dark:text-[#A9C7B3] uppercase tracking-wider">
              Firebase Auth
            </span>
          </div>
          <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] font-medium max-w-xs mx-auto">
            Asia Pacific University • Verified Campus Reusable Bag Network
          </p>
        </div>

        {/* Direct Phone Install Prompt Banner */}
        <PWAInstallButton variant="banner" />

        {/* Auth Mode Switcher (Sign In vs Create Account) */}
        <div className="flex items-center justify-center">
          <div className="bg-[#EFE7D6] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-1 rounded-full flex items-center gap-1 shadow-sm w-full max-w-xs">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setErrorMessage(null);
                setIsForgotPasswordOpen(false);
              }}
              className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'signin' && !isForgotPasswordOpen
                  ? 'bg-[#1F5C3F] text-[#F6F1E7] shadow-sm'
                  : 'text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#1F5C3F] dark:hover:text-[#A9C7B3]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMessage(null);
                setIsForgotPasswordOpen(false);
              }}
              className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'register' && !isForgotPasswordOpen
                  ? 'bg-[#1F5C3F] text-[#F6F1E7] shadow-sm'
                  : 'text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#1F5C3F] dark:hover:text-[#A9C7B3]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-[#ffdad6] dark:bg-[#3A1617] border border-[#ba1a1a]/30 dark:border-[#FFB4AB]/30 text-xs text-[#ba1a1a] dark:text-[#FFB4AB] flex items-start gap-2 shadow-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Forgot Password & Recovery Flow */}
        {isForgotPasswordOpen ? (
          <div className="p-5 rounded-[22px] bg-[#EFE7D6]/60 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#DDD4C1] dark:border-[#2E4238]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                  {resetOobCode ? 'Set a New Password' : 'Recover Password'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsForgotPasswordOpen(false);
                  setResetSubmitted(false);
                  setPasswordResetCompleted(false);
                  setResetOobCode(null);
                  setErrorMessage(null);
                }}
                className="text-xs font-semibold text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7]"
              >
                Back to Sign in
              </button>
            </div>

            {passwordResetCompleted ? (
              <div className="py-4 text-center space-y-2.5">
                <div className="w-10 h-10 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Password Updated!</p>
                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                  Your password for <strong>{resetOobEmail || email}</strong> has been changed. You can sign in now.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPasswordOpen(false);
                    setPasswordResetCompleted(false);
                    setPassword('');
                  }}
                  className="mt-2 px-5 py-2.5 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold"
                >
                  Sign In Now
                </button>
              </div>
            ) : resetOobCode ? (
              <form onSubmit={handleCompleteNewPassword} className="space-y-3">
                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                  Choose a new password for <strong>{resetOobEmail}</strong>.
                </p>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="New password (min 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                    className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-10 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    minLength={6}
                    required
                    className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-3 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[44px] py-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] disabled:opacity-50 text-[#F6F1E7] font-bold text-xs shadow-tactile-sm transition-all"
                >
                  {isLoading ? 'Updating Password...' : 'Save New Password'}
                </button>
              </form>
            ) : resetSubmitted ? (
              <div className="py-3 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Reset Link Sent!</p>
                  <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-1 leading-relaxed">
                    We sent a password reset link to <strong>{resetEmail}</strong>. Open the link in your email to set a new password, then come back here to sign in.
                  </p>
                  <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] mt-1.5">
                    Tip: Check your Spam/Junk folder if it doesn&apos;t appear within 1 minute.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handlePasswordResetSubmit}
                    className="flex-1 min-h-[42px] py-2 px-3 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] hover:bg-[#C3D8C9]/50 dark:hover:bg-[#174A32] text-[#16201B] dark:text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPasswordOpen(false);
                      setResetSubmitted(false);
                      setEmail(resetEmail);
                      setErrorMessage(null);
                    }}
                    className="flex-1 min-h-[42px] py-2 px-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-[#F6F1E7] text-xs font-bold"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePasswordResetSubmit} className="space-y-3">
                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] leading-relaxed">
                  Enter your registered email address below and we&apos;ll send you a secure link to reset your password and recover your account.
                </p>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                  <input
                    type="email"
                    placeholder="student.name@mail.apu.edu.my"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-3 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[44px] py-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] disabled:opacity-50 text-[#F6F1E7] font-bold text-xs shadow-tactile-sm transition-all"
                >
                  {isLoading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
                </button>
                <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] text-center leading-snug">
                  Signed up with Google before? You can also tap Back and choose{' '}
                  <strong className="text-[#16201B] dark:text-[#F6F1E7]">Continue with Google</strong> without needing a password.
                </p>
              </form>
            )}
          </div>
        ) : (
          /* Main Auth Form */
          <div className="p-5 rounded-[22px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            {/* Google Firebase Login Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full py-3.5 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] hover:bg-[#C3D8C9]/45 dark:hover:bg-[#174A32] disabled:opacity-50 text-[#16201B] dark:text-[#F6F1E7] font-bold text-xs flex items-center justify-center gap-2.5 shadow-sm transition-all mb-4"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-[#DDD4C1] dark:bg-[#2E4238]" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#55665D] dark:text-[#A9C7B3]">
                or email & password
              </span>
              <div className="flex-1 h-px bg-[#DDD4C1] dark:bg-[#2E4238]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name (Only on Registration) */}
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Student Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                    <input
                      type="text"
                      placeholder="e.g. Mena Zaki"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-3 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Email field */}
              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  University Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                  <input
                    type="email"
                    placeholder="student.name@mail.apu.edu.my"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-3 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Faculty Selector (Only on Registration) */}
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Faculty / Department
                  </label>
                  <select
                    value={selectedFaculty}
                    onChange={(e) => setSelectedFaculty(e.target.value)}
                    className="w-full h-[48px] px-3 rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] font-semibold outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                  >
                    {faculties.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7]">Password</label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={openForgotPassword}
                      className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] hover:underline py-1"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-10 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Only on Registration) */}
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#55665D] dark:text-[#A9C7B3]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-[48px] rounded-[12px] bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-10 pr-3 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Eco Pledge Checkbox on Registration */}
              {authMode === 'register' && (
                <div className="bg-[#EFE7D6] dark:bg-[#233028] p-3 rounded-xl border border-[#DDD4C1] dark:border-[#2E4238] flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEcoPledgeAccepted(!ecoPledgeAccepted)}
                    className={`w-[20px] h-[20px] rounded-[5px] shrink-0 flex items-center justify-center transition-all ${
                      ecoPledgeAccepted
                        ? 'bg-[#1F5C3F] text-[#F6F1E7]'
                        : 'bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]'
                    }`}
                  >
                    {ecoPledgeAccepted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                  <label
                    onClick={() => setEcoPledgeAccepted(!ecoPledgeAccepted)}
                    className="text-[11px] text-[#16201B] dark:text-[#F6F1E7] font-semibold cursor-pointer select-none leading-tight"
                  >
                    I pledge to borrow reusable EcoCarry bags conscientiously and deposit clean bags to campus kiosks.
                  </label>
                </div>
              )}

              {/* Submit Action Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] disabled:opacity-50 text-[#F6F1E7] font-bold text-xs shadow-tactile-sm transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <span>Authenticating with Firebase...</span>
                ) : (
                  <>
                    <span>{authMode === 'signin' ? 'Sign In to EcoCarry' : 'Create Verified Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Sustainability Assurance Note */}
        <div className="rounded-[20px] bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238] p-4 text-xs text-[#16201B] dark:text-[#F6F1E7] shadow-tactile-sm flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4 text-[#C3D8C9]" />
          </div>
          <div>
            <h4 className="font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">Authenticated Security</h4>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-0.5 leading-relaxed">
              Every borrow, return, and reward transaction is verified through Firebase Security Rules and
              atomic Firestore transactions.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Info & Privacy Link */}
      <div className="pt-6 pb-2 text-center text-[11px] text-[#55665D] dark:text-[#A9C7B3] flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIsPrivacyNoticeOpen(true)}
          className="hover:text-[#1F5C3F] dark:hover:text-[#F6F1E7] underline"
        >
          Campus Privacy Notice
        </button>
        <span>•</span>
        <span>Zero Single-Use Plastics</span>
        <span>•</span>
        <span>APU Green Initiative</span>
      </div>
    </div>
  );
};
