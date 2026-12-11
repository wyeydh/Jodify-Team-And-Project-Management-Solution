import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Zap, Sparkles } from 'lucide-react';

/**
 * RoleLoader.jsx
 * Professional, high-tech percentage loader for Admin, Team Leader, and Employee dashboards.
 */
export default function RoleLoader({ role = 'workspace', title = 'Loading Dashboard...' }) {
  const [percent, setPercent] = useState(5);

  useEffect(() => {
    // Smooth ~450ms ramp to 99% so local API loads don't flash abruptly
    const interval = setInterval(() => {
      setPercent((prev) => {
        if (prev >= 99) {
          clearInterval(interval);
          return 99;
        }
        const inc = prev < 60 ? 5 : prev < 85 ? 3 : 2;
        return Math.min(99, prev + inc);
      });
    }, 18);

    return () => clearInterval(interval);
  }, []);

  const roleMeta = {
    admin: {
      badge: '👑 Admin Command Center',
      subtext: 'Aggregating enterprise statistics, user directories & audit logs...',
      color: 'from-purple-500 to-indigo-600',
      border: 'border-purple-500/30'
    },
    team_leader: {
      badge: '🎯 Team Leader Hub',
      subtext: 'Synchronizing sprint milestones, agile tasks & velocity metrics...',
      color: 'from-blue-500 to-cyan-500',
      border: 'border-blue-500/30'
    },
    employee: {
      badge: '💻 Employee Workspace',
      subtext: 'Loading assigned tasks, attendance logs & active projects...',
      color: 'from-emerald-500 to-teal-500',
      border: 'border-emerald-500/30'
    }
  };

  const current = roleMeta[role] || {
    badge: '⚡ Jodify Workspace',
    subtext: 'Connecting to database & compiling analytics...',
    color: 'from-primary-500 to-indigo-500',
    border: 'border-primary-500/30'
  };

  return (
    <div className="min-h-[500px] flex flex-col items-center justify-center p-8 select-none">
      {/* Central Spinner with Dual Orbiting Rings */}
      <div className="relative w-20 h-20 flex items-center justify-center mb-6">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-500/20 via-indigo-500/20 to-transparent blur-lg animate-pulse" />
        <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-800" />
        <div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 border-r-indigo-500 animate-spin"
          style={{ animationDuration: '1.1s' }}
        />
        <div
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-cyan-400 border-l-primary-400 animate-spin"
          style={{ animationDuration: '1.6s', animationDirection: 'reverse' }}
        />
        <div className="relative z-10 w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center shadow-md shadow-primary-500/30">
          <Zap className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Role Badge & Title */}
      <div className="text-center space-y-1.5 mb-5 max-w-sm">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300 border border-primary-300/40 dark:border-primary-800/60 shadow-xs">
          {current.badge}
        </span>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-1">
          {title}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-sans">
          {current.subtext}
        </p>
      </div>

      {/* Progress Bar & Digital Percentage */}
      <div className="w-64 sm:w-72 max-w-xs space-y-2">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-primary-400" />
            Loading Data
          </span>
          <span className="font-mono font-extrabold text-primary-500 dark:text-primary-400 text-sm tabular-nums bg-white dark:bg-gray-900 px-2 py-0.5 rounded-md border border-gray-200 dark:border-gray-700 shadow-xs">
            {percent}%
          </span>
        </div>

        {/* Progress Track */}
        <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden p-0.5 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 via-indigo-500 to-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.6)] transition-all duration-150 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
