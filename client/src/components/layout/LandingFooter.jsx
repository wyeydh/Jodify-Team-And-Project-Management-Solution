import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, ArrowRight, ShieldCheck, Heart, Github, Twitter,
  Linkedin, Disc as Discord, Mail, CheckCircle2, Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import { BRAND_LOGO, BRAND_NAME } from '../../constants/brand';

export default function LandingFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    toast.success('Thank you for subscribing to Jodify updates!');
    setEmail('');
  };

  const footerLinks = {
    product: [
      { name: 'Project Management', href: '#features' },
      { name: 'Interactive Kanban', href: '#features' },
      { name: '1-Click Attendance', href: '#roles' },
      { name: 'Leave Approval Flow', href: '#roles' },
      { name: 'Role-Based Access (RBAC)', href: '#security' },
      { name: 'Real-time Analytics', href: '#features' },
    ],
    roles: [
      { name: 'Enterprise Administrators', href: '#roles' },
      { name: 'Team Leaders & PMs', href: '#roles' },
      { name: 'Individual Employees', href: '#roles' },
      { name: 'Cross-functional Teams', href: '#roles' },
      { name: 'Remote & Hybrid Orgs', href: '#roles' },
    ],
    resources: [
      { name: 'API Documentation', href: '/dashboard' },
      { name: 'Interactive Live Demo', href: '/login' },
      { name: 'System Architecture', href: '#security' },
      { name: 'Changelog & Updates', href: '#features' },
      { name: 'Community Discussions', href: 'https://github.com' },
    ],
    company: [
      { name: 'About Jodify', href: '#' },
      { name: 'Enterprise Security', href: '#security' },
      { name: 'Privacy Policy', href: '#' },
      { name: 'Terms of Service', href: '#' },
      { name: 'Support & Help Desk', href: 'mailto:support@jodify.com' },
    ],
  };

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800/80 bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-300 transition-colors">
      {/* Newsletter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 border-b border-gray-100 dark:border-gray-900">
        <div className="rounded-3xl bg-gradient-to-br from-primary-50 via-indigo-50/40 to-white dark:from-gray-900 dark:via-gray-900/60 dark:to-gray-950 p-8 sm:p-12 border border-primary-100/70 dark:border-gray-800 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-sm">
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-wider mb-3">
              <Zap className="w-3.5 h-3.5" /> Product Updates
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Stay ahead with Jodify features
            </h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Get bi-weekly product updates, team productivity workflows, and new feature announcements. No spam, guaranteed.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-[280px]">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your corporate email..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-lg shadow-primary-600/30 hover:shadow-primary-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              Subscribe <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Links Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Info Column (Span 2) */}
          <div className="col-span-2 space-y-5">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src={BRAND_LOGO}
                alt={BRAND_NAME}
                className="w-10 h-10 rounded-xl shadow-md shadow-primary-500/25 group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-primary-500 via-primary-300 to-amber-300 bg-clip-text text-transparent">
                  Jodify
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider -mt-1">
                  Employee & Project System
                </span>
              </div>
            </Link>

            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed max-w-sm">
              The modern, unified workspace for engineering teams, agile leaders, and enterprises to coordinate projects, automate attendance, and deliver on time.
            </p>

            {/* Live Operational Status */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              All Systems Operational (PostgreSQL 16)
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850 transition-all hover:scale-110"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850 transition-all hover:scale-110"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850 transition-all hover:scale-110"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.product.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions / Roles */}
          <div className="col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.roles.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.resources.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Trust */}
          <div className="col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.company.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-gray-100 dark:border-gray-900 py-8 bg-gray-50/50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary-600" />
            <span>Enterprise-Grade Security & 256-bit JWT Encryption</span>
          </div>

          <p className="text-center sm:text-right">
            © {new Date().getFullYear()} Jodify Inc. Built for modern agile teams. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
