import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';

export default function WebsitePreloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('Initializing secure workspace...');

  useEffect(() => {
    // Realistic multi-stage progress ramp
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 200);
          return 100;
        }

        // Variable increments to feel like a real asset & shader loading sequence
        let increment = 2;
        if (prev < 30) increment = Math.floor(Math.random() * 4) + 2;
        else if (prev < 70) increment = Math.floor(Math.random() * 5) + 3;
        else if (prev < 90) increment = Math.floor(Math.random() * 3) + 2;
        else increment = Math.floor(Math.random() * 2) + 1;

        const next = Math.min(prev + increment, 100);

        if (next < 30) {
          setStage('Initializing secure PostgreSQL environment...');
        } else if (next < 65) {
          setStage('Compiling 3D Three.js shaders & isometric scenes...');
        } else if (next < 90) {
          setStage('Syncing role permissions & interactive boards...');
        } else {
          setStage('Welcome to JODIFY ✓');
        }

        return next;
      });
    }, 28); // ~1.5s total duration for a silky smooth feel

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {progress <= 100 && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-slate-50 text-gray-900 dark:bg-gray-950 dark:text-white select-none overflow-hidden transition-colors"
        >
          {/* Ambient Background Glow Orbs */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-600/15 rounded-full blur-[120px] pointer-events-none animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/15 rounded-full blur-[100px] pointer-events-none" />

          {/* Central Spinner & Brand Icon */}
          <div className="relative w-28 h-28 flex items-center justify-center mb-8">
            {/* Ambient Pulse Aura */}
            <div className="absolute inset-0 rounded-full bg-primary-500/20 blur-xl animate-pulse" />

            {/* Outer Circular Track */}
            <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-800/80" />

            {/* Primary Spinning Gradient Ring */}
            <div
              className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 border-r-amber-300 animate-spin"
              style={{ animationDuration: '0.85s' }}
            />

            {/* Counter-Rotating Inner Ring */}
            <div
              className="absolute inset-3 rounded-full border-2 border-transparent border-b-amber-300 border-l-primary-400 animate-spin"
              style={{ animationDuration: '1.3s', animationDirection: 'reverse' }}
            />

            {/* Center JODIFY Logo Badge */}
            <img
              src={BRAND_LOGO}
              alt={BRAND_NAME}
              className="relative z-10 w-12 h-12 rounded-2xl shadow-xl shadow-primary-500/40"
            />
          </div>

          {/* Brand Title */}
          <div className="text-center mb-7">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-primary-600 dark:bg-gradient-to-r dark:from-white dark:via-primary-300 dark:to-amber-300 dark:bg-clip-text dark:text-transparent">
              {BRAND_NAME}
            </h1>
            <p className="text-[11px] font-bold tracking-widest uppercase text-gray-500 dark:text-gray-400 mt-1 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3 h-3 text-primary-600 dark:text-primary-400" />
              Smart Employee & Project Management
            </p>
          </div>

          {/* Progress Bar & Percentage */}
          <div className="w-72 sm:w-84 max-w-xs space-y-2.5">
            {/* Progress Track */}
            <div className="h-2 w-full rounded-full bg-gray-200 border border-gray-300 dark:bg-gray-900 dark:border-gray-800 overflow-hidden p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-600 via-primary-500 to-amber-400 shadow-[0_0_15px_rgba(59,130,246,0.45)] transition-all duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Status Text & Numerical Percentage */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 font-mono pt-1">
              <span className="truncate pr-2 text-gray-600 dark:text-gray-300 font-sans text-[11px]">
                {stage}
              </span>
              <span className="font-bold text-primary-600 dark:text-primary-400 tabular-nums">
                {progress}%
              </span>
            </div>
          </div>

          {/* Bottom Security Badge */}
          <div className="absolute bottom-8 flex items-center gap-2 text-[11px] text-gray-500 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>PostgreSQL 16 & JWT Authentication Ready</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
