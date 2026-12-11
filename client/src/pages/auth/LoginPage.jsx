import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ArrowLeft, Sparkles, LogIn,
  ShieldCheck, FolderKanban, TrendingUp, CheckCircle2, Sun, Moon
} from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';
import { useMsal } from '@azure/msal-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  GOOGLE_CLIENT_ID,
  isGoogleConfigured,
  isMicrosoftConfigured,
  loadGoogleIdentityScript,
  microsoftLoginRequest,
} from '../../config/oauthConfig';
import ButtonLoader from '../../components/ui/ButtonLoader';
import GlobalLoader from '../../components/ui/GlobalLoader';

const REMEMBER_EMAIL_KEY = 'jodify_remember_email';

const LoginPage = () => {
  const [email, setEmail] = useState(() => localStorage.getItem(REMEMBER_EMAIL_KEY) || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY)));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(null);
  const [ssoVerifying, setSsoVerifying] = useState(null);
  const [errors, setErrors] = useState({});
  const googleHiddenBtnRef = useRef(null);
  const googleCredentialReceivedRef = useRef(false);

  const { login, oauthLogin, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { instance: msalInstance } = useMsal();
  const navigate = useNavigate();

  const completeLoginRedirect = useCallback((loggedUser) => {
    if (loggedUser?.role === 'admin') {
      localStorage.removeItem('Jodify_token');
      localStorage.removeItem('Jodify_user');
      toast.success('Admin verified! Opening Company Admin Panel...');
      setTimeout(() => {
        window.location.href = 'http://localhost:5174/login';
      }, 700);
      return;
    }

    const roleLabel =
      loggedUser?.role === 'team_leader'
        ? 'Team Leader Dashboard'
        : 'Employee Dashboard';
    toast.success(`Welcome back! Redirecting to ${roleLabel}`);
    navigate('/dashboard', { replace: true });
  }, [navigate]);

  const handleGoogleCredentialResponse = useCallback(async (response) => {
    googleCredentialReceivedRef.current = true;
    if (!response?.credential) {
      toast.error('Google sign-in did not return an identity token.');
      setSsoLoading(null);
      setSsoVerifying(null);
      return;
    }
    setSsoLoading('google');
    setSsoVerifying('google');
    try {
      const loggedUser = await oauthLogin('google', response.credential);
      completeLoginRedirect(loggedUser);
    } catch (err) {
      const message = err.response?.data?.message || 'Google sign-in failed';
      toast.error(message);
    } finally {
      setSsoLoading(null);
      setSsoVerifying(null);
    }
  }, [oauthLogin, completeLoginRedirect]);

  useEffect(() => {
    if (!isGoogleConfigured) return;
    let cancelled = false;
    loadGoogleIdentityScript()
      .then((google) => {
        if (cancelled || !google?.accounts?.id) return;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        if (googleHiddenBtnRef.current) {
          google.accounts.id.renderButton(googleHiddenBtnRef.current, {
            theme: 'outline',
            size: 'large',
            type: 'standard',
          });
        }
      })
      .catch(() => {
        // Handled when user clicks Google Sign-In
      });
    return () => {
      cancelled = true;
    };
  }, [handleGoogleCredentialResponse]);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Work email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid work email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      const loggedUser = await login(email, password);
      completeLoginRedirect(loggedUser);
    } catch (err) {
      const message = err.response?.data?.message || 'Invalid email or password';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isGoogleConfigured) {
      toast.error('Google Sign-In is not configured. Add VITE_GOOGLE_CLIENT_ID to client/.env.');
      return;
    }
    googleCredentialReceivedRef.current = false;
    setSsoLoading('google');
    try {
      const google = await loadGoogleIdentityScript();
      google.accounts.id.prompt((notification) => {
        if (notification.isDismissedMoment()) {
          if (notification.getDismissedReason?.() !== 'credential_returned' && !googleCredentialReceivedRef.current) {
            setSsoLoading(null);
          }
          return;
        }
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const fallbackBtn = googleHiddenBtnRef.current?.querySelector('[role="button"]');
          if (fallbackBtn) {
            const onFocusBack = () => {
              setTimeout(() => {
                if (!googleCredentialReceivedRef.current) {
                  setSsoLoading((prev) => (prev === 'google' ? null : prev));
                }
              }, 800);
              window.removeEventListener('focus', onFocusBack);
            };
            window.addEventListener('focus', onFocusBack);
            fallbackBtn.click();
          } else {
            setSsoLoading(null);
            toast.error('Google Sign-In popup was blocked or dismissed. Please allow popups and try again.');
          }
        }
      });
    } catch (err) {
      setSsoLoading(null);
      toast.error(err.message || 'Failed to initialize Google Sign-In');
    }
  };

  const handleMicrosoftLogin = async () => {
    if (!isMicrosoftConfigured) {
      toast.error('Microsoft Sign-In is not configured. Add VITE_MICROSOFT_CLIENT_ID to client/.env.');
      return;
    }
    setSsoLoading('microsoft');
    try {
      await msalInstance.initialize();
      const result = await msalInstance.loginPopup(microsoftLoginRequest);
      if (!result?.idToken) {
        throw new Error('Microsoft did not return an ID token');
      }
      setSsoVerifying('microsoft');
      const loggedUser = await oauthLogin('microsoft', result.idToken);
      completeLoginRedirect(loggedUser);
    } catch (err) {
      if (err?.errorCode === 'user_cancelled') {
        toast('Microsoft sign-in cancelled.');
      } else {
        const message = err.response?.data?.message || err.message || 'Microsoft sign-in failed';
        toast.error(message);
      }
    } finally {
      setSsoLoading(null);
      setSsoVerifying(null);
    }
  };

  const handleForgotPassword = () => {
    toast('Please contact your Workspace Admin to reset your password.', {
      icon: '🔑',
    });
  };

  return (
    <>
      <GlobalLoader
        show={loading || Boolean(ssoVerifying)}
        message={
          ssoVerifying === 'google'
            ? 'Signing in with Google...'
            : ssoVerifying === 'microsoft'
              ? 'Signing in with Microsoft...'
              : 'Signing in to JODIFY...'
        }
        subtext="Verifying credentials & role permissions"
        fullScreen={true}
      />

      <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 bg-hd-grid relative overflow-hidden transition-colors">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-36 -left-36 w-96 h-96 bg-primary-600/10 dark:bg-primary-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-36 -right-36 w-96 h-96 bg-amber-400/10 dark:bg-primary-600/20 rounded-full blur-[120px] pointer-events-none" />

        {/* LEFT PANEL: Enterprise Workspace Showcase */}
        <div className="hidden lg:flex lg:w-[50%] relative p-12 xl:p-16 flex-col justify-between border-r border-gray-200 dark:border-white/[0.06] bg-gradient-to-br from-white via-slate-50 to-blue-50/70 dark:from-gray-950 dark:via-slate-900/90 dark:to-primary-950/50">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src={BRAND_LOGO}
                alt={BRAND_NAME}
                className="w-11 h-11 rounded-2xl shadow-lg shadow-primary-600/30 group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">JODIFY</span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400 -mt-0.5">
                  Enterprise Workspace
                </span>
              </div>
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-xs font-semibold text-gray-700 dark:text-gray-300 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              JWT &amp; RBAC Protected
            </span>
          </div>

          <div className="my-auto py-8 max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-500/10 border border-primary-200 dark:border-primary-500/20 text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Unified Company Portal
              </span>
              <h2 className="text-3xl xl:text-4xl font-black tracking-tight leading-tight text-gray-900 dark:text-white">
                One centralized workspace for{' '}
                <span className="bg-gradient-to-r from-primary-600 to-blue-500 dark:from-primary-400 dark:via-blue-300 dark:to-amber-300 bg-clip-text text-transparent">
                  every role &amp; team.
                </span>
              </h2>
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Sign in once to access your role-tailored dashboard — real-time Kanban boards, attendance tracking, leave approvals, and enterprise analytics.
              </p>
            </motion.div>

            {/* Floating Workspace Preview Cards */}
            <div className="mt-8 space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 }}
                className="card p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">Jodify SaaS Platform</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Active Sprint • 14 Team Members</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
                    78% Complete
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-primary-600 to-blue-400" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="card p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-black text-gray-900 dark:text-white">+24%</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Sprint Velocity</p>
                  </div>
                </div>
                <div className="card p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-400/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-black text-gray-900 dark:text-white">Role Sync</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Auto-routed access</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-200 dark:border-white/[0.06] pt-5">
            <span>© {new Date().getFullYear()} JODIFY Inc.</span>
            <span>PostgreSQL • JWT • Role-Based Access</span>
          </div>
        </div>

        {/* RIGHT PANEL: Enterprise Login Form */}
        <div className="flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-12 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Jodify Home
              </Link>
              <div className="flex items-center gap-2">
                <div className="flex lg:hidden items-center gap-2">
                  <img src={BRAND_LOGO} alt={BRAND_NAME} className="w-8 h-8 rounded-xl" />
                  <span className="text-lg font-black text-gray-900 dark:text-white">{BRAND_NAME}</span>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-xl bg-white dark:bg-gray-900/80 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:border-primary-400 transition-colors shadow-xs"
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-primary-600" />}
                </button>
              </div>
            </div>

            <div className="card p-8 sm:p-9 shadow-xl dark:shadow-2xl">
              <div className="mb-7">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                  Welcome Back!
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-sm">
                  Sign in with your work email to continue to your workspace.
                </p>
              </div>

              {/* Enterprise OAuth SSO Buttons */}
              <div ref={googleHiddenBtnRef} className="hidden" aria-hidden="true" />
              <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading || Boolean(ssoLoading)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/70 dark:hover:bg-gray-800 border border-gray-200 hover:border-gray-300 dark:border-white/[0.08] dark:hover:border-white/[0.18] text-xs font-semibold text-gray-800 dark:text-gray-200 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {ssoLoading === 'google' ? (
                    <span
                      aria-hidden="true"
                      className="inline-block w-4 h-4 shrink-0 rounded-full border-2 border-white/25 border-t-white border-r-white/80 animate-spin"
                      style={{ animationDuration: '0.65s' }}
                    />
                  ) : (
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                    </svg>
                  )}
                  <span>{ssoLoading === 'google' ? 'Connecting...' : 'Continue with Google'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleMicrosoftLogin}
                  disabled={loading || Boolean(ssoLoading)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/70 dark:hover:bg-gray-800 border border-gray-200 hover:border-gray-300 dark:border-white/[0.08] dark:hover:border-white/[0.18] text-xs font-semibold text-gray-800 dark:text-gray-200 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {ssoLoading === 'microsoft' ? (
                    <span
                      aria-hidden="true"
                      className="inline-block w-4 h-4 shrink-0 rounded-full border-2 border-white/25 border-t-white border-r-white/80 animate-spin"
                      style={{ animationDuration: '0.65s' }}
                    />
                  ) : (
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
                      <path fill="#f25022" d="M1 1h9v9H1z" />
                      <path fill="#00a4ef" d="M1 11h9v9H1z" />
                      <path fill="#7fba00" d="M11 1h9v9h-9z" />
                      <path fill="#ffb900" d="M11 11h9v9h-9z" />
                    </svg>
                  )}
                  <span>{ssoLoading === 'microsoft' ? 'Connecting...' : 'Continue with Microsoft'}</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center mb-5">
                <div className="border-t border-gray-200 dark:border-white/[0.08] w-full" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 bg-white dark:bg-gray-900 whitespace-nowrap">
                  or continue with email
                </span>
                <div className="border-t border-gray-200 dark:border-white/[0.08] w-full" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                    Work Email
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: '' })); }}
                      className={`input-field pl-10 text-sm ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="name@jodify.com"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: '' })); }}
                      className={`input-field pl-10 pr-10 text-sm ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-primary-600 focus:ring-2 focus:ring-primary-500/40 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Remember Me</span>
                  </label>
                </div>

                <ButtonLoader
                  type="submit"
                  loading={loading}
                  loadingText="Signing in..."
                  variant="primary"
                  size="lg"
                  className="w-full shadow-xl shadow-primary-600/30 hover:shadow-primary-600/45"
                  icon={LogIn}
                >
                  Sign In to Workspace
                </ButtonLoader>
              </form>

              {/* Demo Credentials */}
              <div className="mt-6 pt-5 border-t border-gray-200 dark:border-white/[0.08]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" /> Demo Credentials
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => { setEmail('sarah@jodify.com'); setPassword('leader123'); setErrors({}); }}
                    className="p-2.5 rounded-xl bg-gray-50 hover:bg-primary-50 dark:bg-gray-800/60 dark:hover:bg-primary-950/60 border border-gray-200 dark:border-white/[0.08] hover:border-primary-300 dark:hover:border-primary-500/40 text-left hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <span className="font-bold block text-primary-600 dark:text-primary-400">Team Leader</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block truncate font-mono">sarah@jodify.com</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEmail('john@jodify.com'); setPassword('employee123'); setErrors({}); }}
                    className="p-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 dark:bg-gray-800/60 dark:hover:bg-emerald-950/60 border border-gray-200 dark:border-white/[0.08] hover:border-emerald-300 dark:hover:border-emerald-500/40 text-left hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <span className="font-bold block text-emerald-600 dark:text-emerald-400">Employee</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block truncate font-mono">john@jodify.com</span>
                  </button>
                </div>
              </div>

              <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                Don&apos;t have an account?{' '}
                <Link to="/register" className="font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                  Register here
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
