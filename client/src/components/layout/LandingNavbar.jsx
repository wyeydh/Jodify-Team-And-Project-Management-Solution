import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Menu, X, ChevronDown, ChevronRight,
  FolderKanban, ListTodo, Users, LayoutGrid, Sun, Moon
} from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';

const SOLUTIONS_ITEMS = [
  {
    label: 'Project Management',
    desc: 'Track milestones, progress & delivery timelines',
    href: '#features',
    icon: FolderKanban,
  },
  {
    label: 'Task Management',
    desc: 'Drag-and-drop Kanban boards & priority queues',
    href: '#features',
    icon: ListTodo,
  },
  {
    label: 'Team Collaboration',
    desc: 'Align Team Leaders & employees in real time',
    href: '#roles',
    icon: Users,
  },
  {
    label: 'Workspace Management',
    desc: 'Departments, attendance, leaves & audit logs',
    href: '#roles',
    icon: LayoutGrid,
  },
];

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Solutions', href: '#solutions', hasDropdown: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About Us', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function LandingNavbar() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('#home');

  const dropdownRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const isScrollingToRef = useRef(false);

  useEffect(() => {
    const sectionIds = ['home', 'features', 'roles', 'pricing', 'about', 'contact'];
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
      if (isScrollingToRef.current) return;

      const scrollPos = window.scrollY + 140;
      let current = '#home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id === 'roles' ? '#solutions' : `#${id}`;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSolutionsOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (e, href, activeKey) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    setSolutionsOpen(false);
    setActiveSection(activeKey || href);
    isScrollingToRef.current = true;

    const targetId = href.slice(1);
    const target = document.getElementById(targetId);
    const startY = window.scrollY;
    const headerOffset = 80;
    const targetY = target
      ? Math.max(0, target.getBoundingClientRect().top + startY - headerOffset)
      : 0;
    const distance = targetY - startY;
    const duration = 380;
    let startTime = null;

    // Immediate fast start with silky-smooth deceleration
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo({ top: startY + distance * easeOutCubic(progress), behavior: 'instant' });
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        isScrollingToRef.current = false;
        window.history.replaceState(null, '', href);
      }
    };

    requestAnimationFrame(step);
  };

  const openDropdown = () => {
    clearTimeout(hoverTimeoutRef.current);
    setSolutionsOpen(true);
  };

  const closeDropdown = () => {
    hoverTimeoutRef.current = setTimeout(() => setSolutionsOpen(false), 140);
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-gray-200/80 dark:border-white/[0.08] transition-all duration-300 ${scrolled
        ? 'bg-white/85 dark:bg-gray-950/55 backdrop-blur-xl backdrop-saturate-150 shadow-sm dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
        : 'bg-white/70 dark:bg-gray-950/30 backdrop-blur-md'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Navbar Left: JODIFY Logo + Brand Name */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home', '#home')}
            className="flex items-center gap-3 group shrink-0"
          >
            <img
              src={BRAND_LOGO}
              alt={BRAND_NAME}
              className="w-10 h-10 rounded-xl shadow-lg shadow-primary-500/25 group-hover:scale-105 group-hover:shadow-primary-500/40 transition-all duration-300"
            />
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-primary-600 via-primary-500 to-amber-500 dark:from-white dark:via-primary-300 dark:to-amber-300 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                JODIFY
              </span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold tracking-widest uppercase -mt-1">
                Team Workspace
              </span>
            </div>
          </a>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href;

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.label}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={openDropdown}
                    onMouseLeave={closeDropdown}
                  >
                    <button
                      type="button"
                      onClick={() => setSolutionsOpen((prev) => !prev)}
                      className={`relative py-2 inline-flex items-center gap-1 transition-colors duration-200 ease-out ${isActive || solutionsOpen
                        ? 'text-primary-600 dark:text-primary-400'
                        : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                        }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ease-out ${solutionsOpen ? 'rotate-180 text-primary-400' : ''
                          }`}
                      />
                      {isActive && (
                        <motion.span
                          layoutId="landingNavUnderline"
                          transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                          className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-primary-500 to-amber-300"
                        />
                      )}
                    </button>

                    <AnimatePresence>
                      {solutionsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.97 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="absolute left-1/2 -translate-x-1/2 mt-3 w-80 bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl rounded-2xl shadow-xl dark:shadow-2xl border border-gray-200 dark:border-gray-800 p-2.5 z-50"
                        >
                          <div className="space-y-1">
                            {SOLUTIONS_ITEMS.map((sol) => {
                              const Icon = sol.icon;
                              return (
                                <a
                                  key={sol.label}
                                  href={sol.href}
                                  onClick={(e) => handleNavClick(e, sol.href, '#solutions')}
                                  className="flex items-start gap-3 p-3 rounded-xl border border-transparent hover:border-primary-200 dark:hover:border-primary-500/20 hover:bg-gray-50 dark:hover:bg-gray-800/75 hover:translate-x-1 transition-all duration-200 ease-out group"
                                >
                                  <div className="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-200/70 dark:border-primary-500/20 flex items-center justify-center shrink-0 group-hover:bg-primary-600 group-hover:text-white group-hover:scale-105 transition-all duration-200">
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
                                      {sol.label}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{sol.desc}</p>
                                  </div>
                                </a>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.href)}
                  className={`relative py-2 transition-colors duration-200 ease-out ${isActive
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                    }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="landingNavUnderline"
                      transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-primary-500 to-amber-300"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Navbar Right: Theme Toggle, Login & Get Started */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-amber-300 hover:bg-gray-100 dark:hover:bg-gray-800/70 border border-gray-200/80 dark:border-white/[0.08] transition-all duration-200"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-primary-600" />}
            </button>
            {user ? (
              <Link
                to="/dashboard"
                className="btn-primary flex items-center gap-2 text-sm rounded-full shadow-lg shadow-primary-600/25 hover:shadow-primary-600/40 hover:-translate-y-0.5 transition-all duration-300 ease-out group"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 border border-transparent hover:border-gray-200 dark:hover:border-gray-700/80 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 transition-all duration-300 ease-out"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary flex items-center gap-1.5 text-sm rounded-full shadow-lg shadow-primary-600/30 hover:shadow-primary-600/45 hover:-translate-y-0.5 transition-all duration-300 ease-out group"
                >
                  Get Started <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Theme & Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5 text-primary-600" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:text-primary-600 dark:hover:text-primary-400 focus:outline-none transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="lg:hidden border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-950/95 backdrop-blur-2xl overflow-hidden shadow-xl dark:shadow-2xl"
          >
            <div className="px-5 pt-3 pb-6 space-y-2">
              {NAV_ITEMS.map((item) => {
                if (item.hasDropdown) {
                  return (
                    <div key={item.label} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMobileSolutionsOpen((prev) => !prev)}
                        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-base font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${mobileSolutionsOpen ? 'rotate-180 text-primary-600 dark:text-primary-400' : ''
                            }`}
                        />
                      </button>
                      <AnimatePresence>
                        {mobileSolutionsOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="pl-4 space-y-1 overflow-hidden"
                          >
                            {SOLUTIONS_ITEMS.map((sol) => {
                              const Icon = sol.icon;
                              return (
                                <a
                                  key={sol.label}
                                  href={sol.href}
                                  onClick={(e) => handleNavClick(e, sol.href, '#solutions')}
                                  className="flex items-center gap-2.5 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                >
                                  <Icon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                  <span>{sol.label}</span>
                                </a>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href, item.href)}
                    className={`block px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${isActive
                      ? 'bg-primary-50 dark:bg-gray-800 text-primary-600 dark:text-primary-400'
                      : 'text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-4 mt-2 border-t border-gray-200 dark:border-gray-800 flex flex-col gap-2.5">
                {user ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm rounded-full shadow-lg shadow-primary-600/30"
                  >
                    Go to Dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2.5 rounded-full border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm rounded-full shadow-lg shadow-primary-600/30"
                    >
                      Get Started <ChevronRight className="w-4 h-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
