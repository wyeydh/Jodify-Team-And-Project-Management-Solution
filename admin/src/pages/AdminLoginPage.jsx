import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ButtonLoader from '../components/ui/ButtonLoader';
import GlobalLoader from '../components/ui/GlobalLoader';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter admin email and password');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser?.role !== 'admin') {
        localStorage.removeItem('Jodify_token');
        localStorage.removeItem('Jodify_user');
        toast.error('Access denied: Only authorized Admin accounts can access this panel.');
        setTimeout(() => window.location.replace('/login'), 900);
        return;
      }
      toast.success(`Welcome back, ${loggedUser.first_name}!`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail('admin@jodify.com');
    setPassword('admin123');
  };

  return (
    <>
      <GlobalLoader
        show={submitting}
        message="Authenticating Administrator..."
        subtext="Verifying admin privileges & session tokens"
        fullScreen={true}
      />

      <div className="min-h-screen bg-gray-950 bg-hd-grid flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md relative z-10"
        >
          <div className="card p-8 sm:p-10 border border-white/[0.08]">
            <div className="text-center mb-8">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-600/30">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                Company Admin Panel
              </span>
              <h1 className="text-2xl font-bold text-white">Jodify Command Center</h1>
              <p className="text-sm text-gray-400 mt-1">Authorized Administrators Only</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@jodify.com"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <ButtonLoader
                type="submit"
                loading={submitting}
                loadingText="Signing in..."
                variant="primary"
                className="w-full"
              >
                Sign In to Admin Panel
              </ButtonLoader>
            </form>

            <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center justify-between text-xs text-gray-400">
              <span>Demo Admin: admin@jodify.com</span>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
              >
                Auto-fill
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
