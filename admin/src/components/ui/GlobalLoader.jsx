import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';

export default function GlobalLoader({
  show = true,
  message = 'Loading JODIFY...',
  subtext = 'Preparing your workspace & security tokens',
  fullScreen = true,
  percentage: customPercent = null
}) {
  const [percent, setPercent] = useState(customPercent !== null ? customPercent : 12);

  useEffect(() => {
    if (!show) {
      setPercent(0);
      return;
    }

    if (customPercent !== null) {
      setPercent(customPercent);
      return;
    }

    // Auto-advance dynamic percentage ramp if no custom percent provided
    setPercent(10);
    const interval = setInterval(() => {
      setPercent((prev) => {
        if (prev >= 98) {
          clearInterval(interval);
          return 99;
        }
        let inc = 1;
        if (prev < 35) inc = 2;
        else if (prev < 70) inc = 1.5;
        else if (prev < 90) inc = 1;
        else inc = 0.5;
        const next = prev + inc;
        return Number(next.toFixed(0));
      });
    }, 24);

    return () => clearInterval(interval);
  }, [show, customPercent]);

  useEffect(() => {
    if (customPercent !== null) {
      setPercent(customPercent);
    }
  }, [customPercent]);

  if (!show) return null;

  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center p-8 text-center select-none"
    >
      {/* 1. Perfect Centered High-Tech Spinner */}
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* Ambient Glow Aura */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-600/30 via-indigo-600/30 to-blue-400/20 blur-xl animate-pulse" />

        {/* Outer Circular Track Background */}
        <div className="absolute inset-0 rounded-full border-4 border-gray-200/80 dark:border-gray-800" />

        {/* Primary High-Speed Spinning Gradient Ring */}
        <div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-600 border-r-amber-300 animate-spin"
          style={{ animationDuration: '0.9s' }}
        />

        {/* Counter-Rotating Inner Ring */}
        <div
          className="absolute inset-2.5 rounded-full border-2 border-transparent border-b-amber-300 border-l-primary-400 animate-spin"
          style={{ animationDuration: '1.4s', animationDirection: 'reverse' }}
        />

        {/* Center JODIFY Brand Badge */}
        <img
          src={BRAND_LOGO}
          alt={BRAND_NAME}
          className="relative z-10 w-11 h-11 rounded-xl shadow-lg shadow-primary-500/35"
        />
      </div>

      {/* 2. Brand Name & Message */}
      <div className="mt-6 flex flex-col items-center max-w-sm w-full">
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-black text-primary-600 dark:bg-gradient-to-r dark:from-white dark:via-primary-300 dark:to-amber-300 dark:bg-clip-text dark:text-transparent tracking-tight">
            {BRAND_NAME}
          </span>
          <span className="inline-flex gap-1 items-center ml-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
        </div>

        <p className="mt-2 text-sm font-bold text-gray-900 dark:text-gray-100">
          {message}
        </p>

        {/* 3. Progress Bar & Real-time Digital Percentage */}
        <div className="mt-5 w-72 sm:w-80 max-w-xs space-y-2">
          {/* Top Label & Numerical Percentage */}
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-primary-600 dark:text-primary-400" />
              Progress
            </span>
            <span className="font-extrabold text-primary-600 dark:text-primary-400 font-mono tabular-nums text-sm bg-primary-50 dark:bg-primary-950/80 px-2 py-0.5 rounded-md border border-primary-200 dark:border-primary-800/60 shadow-sm">
              {percent}%
            </span>
          </div>

          {/* Progress Track */}
          <div className="h-2 w-full rounded-full bg-gray-200 border border-gray-300 dark:bg-gray-900 dark:border-gray-800 overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-600 via-primary-500 to-amber-400 shadow-[0_0_15px_rgba(59,130,246,0.45)] transition-all duration-100 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Subtext info */}
          {subtext && (
            <p className="text-[11px] text-gray-500 dark:text-gray-400 text-center font-sans truncate pt-0.5">
              {subtext}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (fullScreen) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-50/95 dark:bg-gray-950/95 backdrop-blur-2xl"
        >
          {content}
        </motion.div>
      </AnimatePresence>
    );
  }

  return content;
}
