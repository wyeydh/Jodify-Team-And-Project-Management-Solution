import { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { authService } from '../../services/api';
import ButtonLoader from '../../components/ui/ButtonLoader';
import GlobalLoader from '../../components/ui/GlobalLoader';
import { Mail, Lock, User, Briefcase, Phone, Eye, EyeOff, ArrowLeft, Sparkles, ShieldAlert, UserPlus, Sun, Moon } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    position: '',
    phone: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [regEnabled, setRegEnabled] = useState(true);

  useEffect(() => {
    authService.registrationStatus()
      .then((res) => setRegEnabled(res.data?.enabled !== false))
      .catch(() => setRegEnabled(true));
  }, []);

  // If already logged in, redirect to dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!regEnabled) {
      return toast.error('Public registration is disabled. Contact your Admin.');
    }
    if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim() || !form.password) {
      return toast.error('Please fill in all required fields');
    }
    if (!/\S+@\S+\.\S+/.test(form.email.trim())) {
      return toast.error('Please enter a valid email address');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim().toLowerCase(), role: 'employee' });
      toast.success('Account created successfully! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Full-screen Loading for active registration */}
      <GlobalLoader
        show={loading}
        message="Creating Your JODIFY Account..."
        subtext="Encrypting credentials & provisioning role workspace"
        fullScreen={true}
      />

      <div className="min-h-screen flex items-center justify-center bg-slate-50 bg-hd-grid dark:bg-gray-950 dark:bg-none p-4 sm:p-6 lg:p-8 relative overflow-hidden animate-fade-in">
        {/* Background ambient glowing orbs */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-primary-500/10 dark:bg-primary-500/15 rounded-full blur-[100px] pointer-events-none animate-float" />
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-amber-400/10 dark:bg-primary-500/15 rounded-full blur-[100px] pointer-events-none animate-float-reverse" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl relative z-10"
      >
        {/* Back Link & Theme Toggle */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-600 dark:text-primary-200 dark:hover:text-white transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Jodify Home
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white dark:bg-gray-900/80 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:border-primary-400 transition-colors shadow-sm"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-primary-600" />}
          </button>
        </div>

        {/* Clean, Stable Authentication Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="bg-white dark:bg-gray-900/95 rounded-3xl shadow-xl dark:shadow-2xl border border-gray-200 dark:border-gray-800 p-8 sm:p-10 backdrop-blur-2xl transition-all duration-300"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <img
              src={BRAND_LOGO}
              alt={BRAND_NAME}
              className="inline-block w-16 h-16 rounded-2xl mb-4 shadow-xl shadow-primary-500/30 hover:scale-105 hover:rotate-3 transition-all duration-300"
            />
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Create Your Jodify Account
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 flex items-center justify-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-primary-500" /> Start managing projects, tasks, and attendance
            </p>
          </div>

          {!regEnabled ? (
            <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-3">
              <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">Public Registration Disabled</h2>
              <p className="text-sm text-gray-300">
                New accounts are currently provisioned by an Administrator. Please sign in or contact your Admin.
              </p>
              <Link to="/login" className="btn-primary inline-flex items-center gap-2 mt-2">
                Go to Sign In
              </Link>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* First and Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  First Name *
                </label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                  <input
                    type="text"
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    placeholder="e.g. Alex"
                    className="input-field pl-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Last Name *
                </label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                  <input
                    type="text"
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    placeholder="e.g. Morgan"
                    className="input-field pl-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Email Address *
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@company.com"
                  className="input-field pl-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Password * (min. 6 characters)
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Job Position & Account Role Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Account Type
                </label>
                <div className="input-field text-sm flex items-center justify-between bg-gray-50 dark:bg-gray-800/60 text-gray-700 dark:text-gray-300 cursor-default">
                  <span>Employee Account</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
                    Standard
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Job Position
                </label>
                <div className="relative group">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                  <input
                    type="text"
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    placeholder="e.g. Senior Frontend Dev"
                    className="input-field pl-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Phone Number (optional)
              </label>
              <div className="relative group">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="input-field pl-10 text-sm hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                />
              </div>
            </div>

            {/* Submit Button with Animated ButtonLoader */}
            <ButtonLoader
              type="submit"
              loading={loading}
              loadingText="Creating your account..."
              variant="primary"
              size="lg"
              className="w-full mt-5 shadow-xl shadow-primary-600/30 hover:shadow-2xl hover:shadow-primary-600/40"
              icon={UserPlus}
            >
              Create Account & Enter Jodify
            </ButtonLoader>
          </form>
          )}

          {/* Footer switch to login */}
          <div className="mt-8 pt-5 border-t border-gray-200 dark:border-gray-800 text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                Sign In here
              </Link>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  </>
);
}
