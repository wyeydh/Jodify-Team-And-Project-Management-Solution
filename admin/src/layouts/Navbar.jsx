import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from '../components/ui/NotificationBell';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, Sun, Moon, LogOut, ChevronDown, User,
  Search, ExternalLink, Shield, Sparkles
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const { user, logout, isLoggingOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    // Route based on role or to tasks/projects
    if (user?.role === 'admin') {
      navigate(`/dashboard/tasks`);
    } else if (user?.role === 'team_leader') {
      navigate(`/dashboard/tl-tasks`);
    } else {
      navigate(`/dashboard/my-tasks`);
    }
  };

  const roleLabels = {
    admin: { label: 'Admin', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' },
    team_leader: { label: 'Team Leader', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
    employee: { label: 'Employee', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  };

  const currentRole = roleLabels[user?.role] || { label: 'User', color: 'bg-gray-100 text-gray-700' };

  return (
    <header className="sticky top-0 z-30 bg-white/85 dark:bg-gray-900/85 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="flex items-center justify-between h-16 px-4 md:px-6 lg:px-8 gap-4">
        {/* Left Side: Mobile Menu Button & Welcome / Search */}
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Open Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, projects, team..."
              className="w-full pl-10 pr-12 py-2 rounded-xl border border-gray-200 dark:border-gray-700/80 bg-gray-50/70 dark:bg-gray-800/70 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white dark:focus:bg-gray-800 transition-all placeholder:text-gray-400"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden md:flex items-center">
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-400 bg-gray-200/60 dark:bg-gray-700 rounded border border-gray-300 dark:border-gray-600">
                ⌘K
              </kbd>
            </div>
          </form>

          {/* Welcome greeting on Mobile / Tablet if search hidden */}
          <div className="sm:hidden">
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
              Hi, {user?.first_name || 'Team'}
            </h2>
          </div>
        </div>

        {/* Right Side Tools & User Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Public Website Preview Link */}
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
            title="Open Client Portal"
          >
            <span>Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-amber-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-primary-600" />}
          </button>

          {/* Notification Center Bell */}
          <NotificationBell />

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => {
                setShowProfile(!showProfile);
              }}
              className="flex items-center gap-2 p-1 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700/80 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="User Profile Menu"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                  {user?.first_name?.[0] || 'U'}{user?.last_name?.[0] || ''}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-gray-900" />
              </div>

              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 leading-tight">
                  {user?.first_name} {user?.last_name}
                </span>
                <span className="text-[10px] text-gray-400 capitalize">{currentRole.label}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden sm:block" />
            </button>

            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50 divide-y divide-gray-100 dark:divide-gray-800"
                >
                  <div className="p-4">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
                    <div className="mt-2.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${currentRole.color}`}>
                        {currentRole.label}
                      </span>
                    </div>
                  </div>

                  <div className="py-1.5">
                    <Link
                      to="/dashboard/profile"
                      onClick={() => setShowProfile(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
                    >
                      <User className="w-4 h-4 text-gray-400" />
                      My Profile & Settings
                    </Link>
                    <Link
                      to="/"
                      onClick={() => setShowProfile(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium sm:hidden"
                    >
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                      Public Website
                    </Link>
                  </div>

                  <div className="p-1.5">
                    <button
                      onClick={logout}
                      disabled={isLoggingOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-left disabled:opacity-50 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
