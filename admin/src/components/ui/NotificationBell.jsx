import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Bell, CheckCheck, Trash2, CheckCircle2, AlertTriangle, AlertCircle,
  Info, FolderKanban, ListTodo, CalendarOff, UserPlus, Sparkles, Maximize2, X
} from 'lucide-react';
import { notificationService } from '../../services/api';

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  return new Date(dateInput).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getTypeMeta(type) {
  switch (type) {
    case 'task':
      return { icon: ListTodo, bg: 'bg-blue-500/15 text-blue-400 border-blue-500/25' };
    case 'project':
      return { icon: FolderKanban, bg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25' };
    case 'leave':
      return { icon: CalendarOff, bg: 'bg-purple-500/15 text-purple-400 border-purple-500/25' };
    case 'user':
      return { icon: UserPlus, bg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' };
    case 'success':
      return { icon: CheckCircle2, bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' };
    case 'warning':
      return { icon: AlertTriangle, bg: 'bg-amber-500/15 text-amber-400 border-amber-500/25' };
    case 'error':
      return { icon: AlertCircle, bg: 'bg-rose-500/15 text-rose-400 border-rose-500/25' };
    default:
      return { icon: Info, bg: 'bg-slate-500/15 text-slate-300 border-slate-500/25' };
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [ringing, setRinging] = useState(false);

  const prevUnreadRef = useRef(0);
  const dropdownRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await notificationService.getUnreadCount();
      const count = res.data?.unreadCount ?? 0;
      if (count > prevUnreadRef.current) {
        setRinging(true);
        setTimeout(() => setRinging(false), 1200);
      }
      prevUnreadRef.current = count;
      setUnreadCount(count);
    } catch {
      // silent background poll
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await notificationService.getAll({ limit: 50 });
      setNotifications(res.data?.notifications || []);
      const count = res.data?.unreadCount ?? 0;
      prevUnreadRef.current = count;
      setUnreadCount(count);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(timer);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (open || viewAllOpen) {
      fetchNotifications();
    }
  }, [open, viewAllOpen, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await notificationService.markRead(id);
    } catch {
      fetchNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    prevUnreadRef.current = 0;
    try {
      await notificationService.markAllRead();
      toast.success('All notifications marked as read');
    } catch {
      fetchNotifications();
    }
  };

  const handleDelete = async (e, id, wasUnread) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await notificationService.remove(id);
    } catch {
      toast.error('Failed to delete notification');
      fetchNotifications();
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'read') return n.is_read;
    return true;
  });

  const renderList = (items) => {
    if (loading) {
      return (
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3 animate-pulse">
              <div className="w-9 h-9 rounded-xl bg-gray-800 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-gray-800 rounded w-3/4" />
                <div className="h-3 bg-gray-800/70 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="py-10 text-center px-4">
          <div className="w-11 h-11 rounded-2xl bg-gray-800/80 border border-white/[0.06] flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-5 h-5 text-primary-400" />
          </div>
          <p className="text-sm font-semibold text-gray-200">
            {filter === 'unread' ? 'No unread notifications' : filter === 'read' ? 'No read notifications' : 'All caught up!'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            You&apos;ll see updates for tasks, projects, and leaves here.
          </p>
        </div>
      );
    }

    return items.map((n) => {
      const { icon: Icon, bg } = getTypeMeta(n.type);
      return (
        <div
          key={n.id}
          onClick={() => !n.is_read && handleMarkRead(n.id)}
          className={`group p-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
            !n.is_read
              ? 'bg-primary-950/25 hover:bg-primary-950/40'
              : 'hover:bg-gray-800/50'
          }`}
        >
          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${bg}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={`text-sm leading-snug ${!n.is_read ? 'font-semibold text-white' : 'font-medium text-gray-300'}`}>
                {n.title}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary-500" />}
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, n.id, !n.is_read)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  title="Delete notification"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
            <p className="text-[11px] text-gray-500 mt-1.5">{formatRelativeTime(n.created_at)}</p>
          </div>
        </div>
      );
    });
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="p-2.5 rounded-xl border border-transparent hover:border-gray-700/80 text-gray-300 hover:bg-gray-800 transition-colors relative"
          aria-label="Notifications"
        >
          <motion.div
            animate={ringing ? { rotate: [0, -18, 18, -12, 12, 0] } : { rotate: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Bell className="w-4 h-4" />
          </motion.div>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-red-500/40">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-gray-900 rounded-2xl shadow-2xl border border-white/[0.08] overflow-hidden z-50 backdrop-blur-2xl"
            >
              {/* Header */}
              <div className="px-4 py-3 bg-gray-800/60 border-b border-white/[0.06]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/25 text-[11px] font-semibold">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 mt-2.5">
                  {['all', 'unread', 'read'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                        filter === tab
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05]">
                {renderList(filtered.slice(0, 8))}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 bg-gray-800/40 border-t border-white/[0.06] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setViewAllOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300 py-1 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  View All Notifications
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full Notification Center Modal */}
      <AnimatePresence>
        {viewAllOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewAllOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-2xl bg-gray-900 border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[85vh]"
            >
              <div className="px-6 py-4 bg-gray-800/60 border-b border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-500/15 border border-primary-500/25 flex items-center justify-center text-primary-400">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Notification Center</h2>
                    <p className="text-xs text-gray-400">{unreadCount} unread of {notifications.length} total</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="btn-secondary text-xs px-3 py-1.5 inline-flex items-center gap-1.5"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark All as Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewAllOpen(false)}
                    className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-2.5 border-b border-white/[0.06] flex items-center gap-2 bg-gray-900/80">
                {['all', 'unread', 'read'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                      filter === tab
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
                {renderList(filtered)}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
