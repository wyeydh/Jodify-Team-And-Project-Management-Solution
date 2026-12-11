import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LandingNavbar from '../../components/layout/LandingNavbar';
import LandingFooter from '../../components/layout/LandingFooter';
import Hero3DScene from '../../components/3d/Hero3DScene';
import Hero3DMockup from '../../components/3d/Hero3DMockup';
import Card3DTilt from '../../components/3d/Card3DTilt';
import WebsitePreloader from '../../components/ui/WebsitePreloader';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import {
  Zap, ArrowRight, CheckCircle2, Shield, Users, FolderKanban,
  CalendarCheck, CalendarOff, BarChart3, Sparkles, Sun, Moon,
  ChevronRight, Lock, Layers, Rocket, Star, TrendingUp, Check,
  Mail, Clock, Send, Building2, Award
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('team_leader');
  const [loadingComplete, setLoadingComplete] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sendingContact, setSendingContact] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const featuresList = [
    {
      id: 'kanban',
      title: 'Kanban Task Management',
      category: 'Execution & Delivery',
      desc: 'Visual drag-and-drop workflow with four status stages (Pending, In Progress, Review, Completed), priority tagging, and threaded comments.',
      icon: FolderKanban,
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      glowBg: 'from-blue-500/20 via-amber-300/10',
      accentText: 'text-primary-600 dark:text-primary-400',
      roles: ['Admin', 'Team Leader', 'Employee'],
      highlights: [
        'Drag-and-drop Kanban board across Pending, In Progress, Review & Completed',
        'Priority levels (Low, Medium, High, Urgent) with automatic due-date alerts',
        'Threaded task comments and instant status notifications to Team Leaders',
        'Automatic project progress calculation as tasks move to Completed',
      ],
    },
    {
      id: 'attendance',
      title: '1-Click Daily Attendance',
      category: 'Workforce Tracking',
      desc: 'Accurate punch-in and punch-out logging. Automatically calculates working hours, breaks, and maintains monthly employee audit trails.',
      icon: CalendarCheck,
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300',
      glowBg: 'from-amber-400/20 via-blue-500/10',
      accentText: 'text-amber-600 dark:text-amber-300',
      roles: ['Admin', 'Employee'],
      highlights: [
        'One-click daily Check-In and Check-Out directly from Employee Dashboard',
        'Real-time calculation of total working hours and daily attendance status',
        'Monthly attendance history table with date filtering and status badges',
        'Company-wide attendance overview & analytics in the Admin Panel',
      ],
    },
    {
      id: 'leaves',
      title: 'Fast Leave Workflows',
      category: 'HR & Approvals',
      desc: 'Sick, casual, annual, maternity, or unpaid leave. Employees submit in seconds and managers approve or reject with instant notification alerts.',
      icon: CalendarOff,
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      glowBg: 'from-blue-500/20 via-amber-300/10',
      accentText: 'text-blue-600 dark:text-blue-400',
      roles: ['Admin', 'Team Leader', 'Employee'],
      highlights: [
        'Supports Sick, Casual, Annual, Maternity, Paternity, and Unpaid leave',
        'Instant notifications sent to Admins and Team Leaders on submission',
        'One-click Approve / Reject actions with loading spinners & audit timestamps',
        'Live approval status tracking for employees in their Leave Requests portal',
      ],
    },
    {
      id: 'analytics',
      title: 'Interactive Analytics',
      category: 'Executive Insights',
      desc: 'Real-time Recharts visualizations showing monthly task velocity, project completion rates, attendance breakdowns, and team velocity.',
      icon: BarChart3,
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      glowBg: 'from-emerald-500/20 via-cyan-500/10',
      accentText: 'text-emerald-600 dark:text-emerald-400',
      roles: ['Admin', 'Team Leader'],
      highlights: [
        'Task Velocity & Completion Trend gradient area charts powered by PostgreSQL',
        'Project Portfolio Health donut breakdown with live project counts',
        'Tasks Per Member & completion rate reporting for Team Leaders',
        'Department staffing & today’s attendance distribution charts',
      ],
    },
    {
      id: 'teams',
      title: 'Department & Team Structure',
      category: 'Organization Hierarchy',
      desc: 'Model your real-world organizational hierarchy. Assign department heads, establish agile teams, and link developers to active projects.',
      icon: Users,
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      glowBg: 'from-amber-500/20 via-orange-500/10',
      accentText: 'text-amber-600 dark:text-amber-400',
      roles: ['Admin', 'Team Leader'],
      highlights: [
        'Create and manage Departments with designated Department Heads',
        'Build agile Teams with assigned Team Leaders and dynamic member rosters',
        'Link teams and individual members directly to active Projects',
        'Dedicated My Team view for Team Leaders to monitor member workload',
      ],
    },
    {
      id: 'security',
      title: 'Role-Based Security',
      category: 'Enterprise Protection',
      desc: 'Hardened with bcrypt password hashing, stateless JWT authentication, and strict server-side authorization middleware on every endpoint.',
      icon: Shield,
      iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
      glowBg: 'from-rose-500/20 via-pink-500/10',
      accentText: 'text-rose-600 dark:text-rose-400',
      roles: ['Admin', 'Team Leader', 'Employee'],
      highlights: [
        'Stateless JWT authentication with configurable expiration and token checks',
        '12-round bcrypt password hashing before storing credentials in PostgreSQL',
        'Strict RBAC middleware isolating Admin, Team Leader, and Employee endpoints',
        'Separate Admin Panel portal preventing public privileged account sign-ups',
      ],
    },
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    setSendingContact(true);
    setTimeout(() => {
      setSendingContact(false);
      toast.success('Message sent! Our team will respond shortly.');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    }, 500);
  };

  const roleFeatures = {
    team_leader: {
      title: 'Team Leader Productivity Suite',
      desc: 'Empower project leads with dynamic task delegation, milestone tracking, and real-time team performance visibility.',
      highlights: [
        'Project assignment and deadline tracking with status alerts',
        'Assign tasks with granular priority (Urgent, High, Medium, Low)',
        'Kanban task reviews & approval workflows',
        'Team productivity metrics and workload balancing'
      ],
      badge: '🎯 Project Delivery',
      metric: '4x Faster',
      metricSub: 'Task delivery cycle'
    },
    employee: {
      title: 'Employee Focus & Self-Service',
      desc: 'Provide team members with a clean workspace to manage daily assignments, submit work, and punch attendance with 1-click.',
      highlights: [
        'Interactive drag-and-drop Kanban task board',
        'Instant daily punch-in & punch-out attendance logging',
        'Quick leave application with real-time approval status',
        'Threaded task comments and collaborative work notes'
      ],
      badge: '💻 Daily Productivity',
      metric: '1-Click',
      metricSub: 'Attendance & updates'
    }
  };

  return (
    <>
      {!loadingComplete && (
        <WebsitePreloader onComplete={() => setLoadingComplete(true)} />
      )}

      {loadingComplete && (
        <div className="min-h-screen bg-slate-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300 overflow-x-clip animate-fade-in bg-hd-grid">
          {/* 1. Header / Navbar */}
          <LandingNavbar />

      {/* 2. Hero Section with dynamic 3D Three.js WebGL Scene */}
      <section id="home" className="relative overflow-hidden pt-20 pb-20 lg:pt-24 lg:pb-28">
        {/* Interactive 3D WebGL Three.js Particle and Geometry Scene */}
        <Hero3DScene />

        {/* Ambient Gradient Glow Orbs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-primary-600/20 via-blue-500/15 to-amber-300/15 rounded-full blur-[100px] pointer-events-none -z-10 animate-pulse-slow" />
        <div className="absolute top-1/3 -left-32 w-80 h-80 bg-blue-500/15 rounded-full blur-[90px] pointer-events-none -z-10 animate-float" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 bg-amber-300/10 rounded-full blur-[90px] pointer-events-none -z-10 animate-float-reverse" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Animated Badge with pulsing dot */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-primary-50/90 dark:bg-primary-950/70 border border-primary-200/80 dark:border-primary-800/80 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-wider mb-8 shadow-sm hover:scale-105 transition-transform cursor-pointer">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
            </span>
            <Sparkles className="w-3.5 h-3.5 text-primary-500" /> Next-Gen Enterprise SaaS Management
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-gray-900 dark:text-white max-w-5xl mx-auto leading-[1.12]">
            Smart Employee & Project Management for{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary-600 to-blue-500 dark:from-primary-400 dark:via-blue-300 dark:to-amber-300 bg-clip-text text-transparent">
                High-Growth Teams
              </span>
              <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-primary-600 to-blue-500 dark:from-primary-500 dark:to-amber-300 rounded-full opacity-70"></span>
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-7 text-lg sm:text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Eliminate operational silos across your software enterprise. Jodify unites project tracking, interactive drag-and-drop Kanban boards, 1-click attendance, and leave workflows into one intuitive workspace.
          </p>

          {/* Action CTAs with hover shadows & scaling */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-500 hover:to-primary-600 text-white font-bold text-base shadow-xl shadow-primary-600/30 hover:shadow-2xl hover:shadow-primary-600/50 hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 group"
            >
              Start Free Today{' '}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 hover:bg-white dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-bold text-base shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2 backdrop-blur-md"
            >
              Sign In to Demo Account
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/60 px-3.5 py-1.5 rounded-full border border-gray-200/60 dark:border-gray-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> PostgreSQL Backed
            </span>
            <span className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/60 px-3.5 py-1.5 rounded-full border border-gray-200/60 dark:border-gray-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Role-Based Access Control
            </span>
            <span className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/60 px-3.5 py-1.5 rounded-full border border-gray-200/60 dark:border-gray-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Interactive Kanban Boards
            </span>
            <span className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/60 px-3.5 py-1.5 rounded-full border border-gray-200/60 dark:border-gray-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zero Config Needed
            </span>
          </div>

          {/* 3. Hero Visual Mockup with Interactive 3D Isometric View */}
          <Hero3DMockup />
        </div>
      </section>

      {/* 4. Core Features Grid with Hover Shadows */}
      <section id="features" className="py-24 bg-gray-50/60 dark:bg-gray-900/40 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2">
              Enterprise Features
            </h2>
            <h3 className="text-3xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
              Built Specifically for Software Teams
            </h3>
            <p className="mt-4 text-base text-gray-600 dark:text-gray-300">
              From high-level enterprise reporting to daily individual task execution, Jodify keeps every developer and manager synchronized.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuresList.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card3DTilt key={feat.id} maxTilt={15} scale={1.03} depth={20} className="h-full">
                  <div
                    onClick={() => setSelectedFeature(feat)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedFeature(feat);
                      }
                    }}
                    className="card-hoverable p-8 group h-full flex flex-col justify-between relative overflow-hidden cursor-pointer"
                  >
                    <div className={`absolute -top-12 -right-12 w-36 h-36 bg-gradient-to-br ${feat.glowBg} to-transparent rounded-full blur-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    <div>
                      <div className={`w-14 h-14 rounded-2xl ${feat.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-md`}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {feat.title}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                    <div className={`pt-4 flex items-center gap-1.5 text-xs font-bold ${feat.accentText} opacity-75 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300`}>
                      <span>Explore capability</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Card3DTilt>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Role Tailored Showcase */}
      <section id="roles" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2">
              Tailored Role Experience
            </h2>
            <h3 className="text-3xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
              A Dedicated Dashboard for Every Role
            </h3>
          </div>

          {/* Role Tabs with smooth active transition */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex p-1.5 rounded-2xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 shadow-inner">
              <button
                onClick={() => setActiveTab('team_leader')}
                className={`px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                  activeTab === 'team_leader'
                    ? 'bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-md scale-105'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                🎯 Team Leader
              </button>
              <button
                onClick={() => setActiveTab('employee')}
                className={`px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                  activeTab === 'employee'
                    ? 'bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-md scale-105'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                💻 Employee
              </button>
            </div>
          </div>

          {/* Active Tab Content Card with Floating Metric and 3D Tilt */}
          <div className="max-w-4xl mx-auto">
            <Card3DTilt maxTilt={10} scale={1.01} depth={30}>
              <div className="card p-8 sm:p-14 shadow-2xl border-primary-100 dark:border-primary-900/40 relative overflow-hidden group">
                {/* Background subtle watermark */}
                <div className="absolute top-0 right-0 p-8 opacity-5 dark:opacity-10 pointer-events-none text-9xl font-black">
                  {activeTab === 'team_leader' ? '🎯' : '💻'}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 w-fit">
                    {roleFeatures[activeTab].badge}
                  </span>

                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700 text-right">
                    <p className="text-lg font-black text-primary-600 dark:text-primary-400 leading-tight">
                      {roleFeatures[activeTab].metric}
                    </p>
                    <p className="text-[11px] text-gray-500 font-medium">
                      {roleFeatures[activeTab].metricSub}
                    </p>
                  </div>
                </div>

                <h4 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
                  {roleFeatures[activeTab].title}
                </h4>
                <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed mb-8">
                  {roleFeatures[activeTab].desc}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-gray-100 dark:border-gray-800">
                  {roleFeatures[activeTab].highlights.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">{item}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                  <Link
                    to="/register"
                    className="btn-primary flex items-center gap-2 text-sm shadow-lg shadow-primary-600/30"
                  >
                    Launch {roleFeatures[activeTab].badge} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </section>

      {/* 6. Security Bar */}
      <section id="security" className="py-20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-y border-gray-200 dark:border-gray-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card3DTilt maxTilt={15} scale={1.03} depth={20} className="h-full">
              <div className="flex items-start gap-5 p-6 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-100/80 dark:hover:bg-white/10 transition-all duration-300 h-full">
                <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-600/30 border border-primary-200 dark:border-primary-500/40 flex items-center justify-center flex-shrink-0 text-primary-600 dark:text-primary-400 shadow-sm dark:shadow-lg dark:shadow-primary-500/20">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <h5 className="font-bold text-lg text-gray-900 dark:text-white">Bcrypt 12-Round Hashing</h5>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1.5 leading-relaxed">Passwords never touch storage unhashed. Cryptographically irreversible encryption.</p>
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={15} scale={1.03} depth={20} className="h-full">
              <div className="flex items-start gap-5 p-6 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-100/80 dark:hover:bg-white/10 transition-all duration-300 h-full">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-400/15 border border-amber-200 dark:border-amber-300/30 flex items-center justify-center flex-shrink-0 text-amber-600 dark:text-amber-300 shadow-sm dark:shadow-lg dark:shadow-amber-400/15">
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <h5 className="font-bold text-lg text-gray-900 dark:text-white">Cryptographic JWT Tokens</h5>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1.5 leading-relaxed">Stateless, signed authentication tokens strictly verified against user roles on each request.</p>
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={15} scale={1.03} depth={20} className="h-full">
              <div className="flex items-start gap-5 p-6 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-100/80 dark:hover:bg-white/10 transition-all duration-300 h-full">
                <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-600/25 border border-primary-200 dark:border-primary-500/40 flex items-center justify-center flex-shrink-0 text-primary-600 dark:text-primary-300 shadow-sm dark:shadow-lg dark:shadow-primary-500/20">
                  <Layers className="w-7 h-7" />
                </div>
                <div>
                  <h5 className="font-bold text-lg text-gray-900 dark:text-white">Full Audit Activity Logs</h5>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1.5 leading-relaxed">Every sensitive update, creation and deletion is timestamped and tracked by IP.</p>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-gray-200 dark:border-gray-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20 text-xs font-bold uppercase tracking-wider mb-3">
              Transparent Pricing
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
              Plans Built for Growing Teams
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Start free and scale effortlessly as your organization expands.
            </p>

            {/* Billing Toggle */}
            <div className="mt-7 inline-flex items-center p-1.5 rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                  !annualBilling ? 'bg-[#2563EB] text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  annualBilling ? 'bg-[#2563EB] text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Annual
                <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-emerald-500/20 text-emerald-300">
                  -20%
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Starter',
                price: '$0',
                billingNote: 'Free forever for small teams',
                desc: 'For small teams getting started with projects & tasks.',
                features: ['Up to 10 team members', 'Kanban task boards', 'Daily attendance tracking', 'Basic notifications'],
                details: ['Employee & Team Leader dashboards', 'Real-time PostgreSQL persistence', 'Community email support'],
              },
              {
                name: 'Growth',
                price: annualBilling ? '$15' : '$19',
                billingNote: annualBilling ? 'Billed annually (20% off)' : 'Billed monthly',
                popular: true,
                desc: 'For scaling organizations needing full visibility.',
                features: ['Unlimited projects & teams', 'Leave approval workflows', 'Team Leader reports & KPIs', 'Priority email support'],
                details: ['Full Kanban + Task velocity analytics', 'Department & team hierarchy tools', 'Instant bell & toast notifications'],
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                billingNote: 'Custom annual contract & SLA',
                desc: 'For large companies requiring dedicated controls.',
                features: ['Dedicated Admin Panel', 'Immutable audit logs', 'Custom RBAC & SLA', 'Priority 24/7 support'],
                details: ['Separate Admin Command Center portal', 'Organization-wide attendance & leave audits', 'Dedicated onboarding specialist'],
              },
            ].map((plan) => (
              <Card3DTilt key={plan.name} maxTilt={10} scale={1.02} depth={20} className="h-full">
                <div
                  onClick={() => setSelectedPlan(plan)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPlan(plan);
                    }
                  }}
                  className={`card-hoverable p-8 group h-full flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                    plan.popular ? 'border-[#2563EB]/70 ring-1 ring-[#2563EB]/40' : ''
                  }`}
                >
                  <div className="absolute -top-12 -right-12 w-36 h-36 bg-gradient-to-br from-blue-500/20 via-amber-300/10 to-transparent rounded-full blur-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {plan.name}
                      </h3>
                      {plan.popular && (
                        <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#2563EB] text-white shadow-md shadow-blue-600/30">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="text-4xl font-black text-gray-900 dark:text-white">{plan.price}</span>
                      {plan.price !== 'Custom' && <span className="text-sm text-gray-500 dark:text-gray-400">/user/mo</span>}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{plan.desc}</p>
                    <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/register"
                    onClick={(e) => e.stopPropagation()}
                    className={`mt-8 w-full py-3 rounded-xl font-semibold text-sm text-center inline-flex items-center justify-center gap-2 transition-all duration-300 ${
                      plan.popular
                        ? 'btn-primary shadow-lg shadow-blue-600/30'
                        : 'bg-gray-100 text-gray-900 border border-gray-200 hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] dark:bg-gray-800/90 dark:text-gray-100 dark:border-gray-700'
                    }`}
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Card3DTilt>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-24 bg-gray-100/70 dark:bg-gray-900/40 border-t border-gray-200 dark:border-gray-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider mb-3">
              About JODIFY
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
              Built for Modern Engineering &amp; Operations Teams
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">
              JODIFY unifies project tracking, Kanban task boards, attendance, leave management, and enterprise analytics into one fast, role-secured workspace.
            </p>
            <p className="mt-3 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              Designed with separate Employee, Team Leader, and Admin Command Center portals backed by PostgreSQL and JWT security, JODIFY keeps every department aligned without clutter.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-sm">
                Start Free Workspace <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary inline-flex items-center gap-2 text-sm">
                Sign In
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { icon: Building2, value: '3 Portals', label: 'Admin, Team Lead & Employee', color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/15' },
              { icon: TrendingUp, value: '99.9%', label: 'Workspace Uptime SLA', color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15' },
              { icon: Shield, value: 'RBAC + JWT', label: 'Enterprise Role Security', color: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-400/15' },
              { icon: Award, value: 'Real-Time', label: 'PostgreSQL Live Sync', color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/15' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="card-hoverable p-6 group relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-28 h-28 bg-primary-500/15 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-black text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{item.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="py-24 border-t border-gray-200 dark:border-gray-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20 text-xs font-bold uppercase tracking-wider mb-3">
              Contact Us
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
              Get in Touch with JODIFY
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Questions about onboarding, pricing, or enterprise setup? We&apos;re here to help.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch">
            {/* Contact Info Cards */}
            <div className="lg:col-span-2 space-y-4">
              {[
                { icon: Mail, title: 'Email Support', value: 'support@jodify.com', sub: 'Fast response within 24 hours' },
                { icon: Building2, title: 'Enterprise Sales', value: 'enterprise@jodify.com', sub: 'Custom workspace onboarding' },
                { icon: Clock, title: 'Support Hours', value: 'Mon – Fri, 9:00 AM – 7:00 PM', sub: 'Dedicated engineering support' },
              ].map((info) => {
                const Icon = info.icon;
                return (
                  <div key={info.title} className="card-hoverable p-5 group flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">{info.title}</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{info.value}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{info.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-3 card p-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Send Us a Message</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">Fill out the form below and our team will reach out.</p>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="input-field text-sm"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Work Email *"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="input-field text-sm"
                    required
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subject (e.g. Enterprise Demo)"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="input-field text-sm"
                />
                <textarea
                  rows={4}
                  placeholder="Tell us about your team and requirements... *"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="input-field text-sm"
                  required
                />
                <button
                  type="submit"
                  disabled={sendingContact}
                  className="btn-primary inline-flex items-center gap-2 text-sm disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {sendingContact ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call To Action Banner with Shadow Glow */}
      <section id="cta" className="py-24 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-blue-900 p-10 sm:p-16 text-center text-white shadow-2xl shadow-primary-700/40 hover:shadow-primary-700/60 transition-all duration-500 relative overflow-hidden border border-amber-300/20">
            {/* Ambient inner particle glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-md">
                🚀 Deploy in Minutes
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
                Ready to Experience Jodify?
              </h2>
              <p className="mt-4 text-base sm:text-lg text-primary-100 max-w-2xl mx-auto">
                Join high-performing software companies that run projects, team tasks, and employee workflows on Jodify.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-primary-700 font-extrabold text-base hover:bg-gray-50 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  Create Your Free Account
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary-800/80 border border-white/20 text-white font-bold text-base hover:bg-primary-900 shadow-md transition-all duration-300"
                >
                  Demo Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

        {/* 8. Proper & Responsive SaaS Footer */}
        <LandingFooter />

        {/* Feature Details Modal */}
        <Modal
          isOpen={Boolean(selectedFeature)}
          onClose={() => setSelectedFeature(null)}
          title={selectedFeature?.title || 'Feature Details'}
          size="md"
        >
          {selectedFeature && (() => {
            const Icon = selectedFeature.icon;
            return (
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl ${selectedFeature.iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                      {selectedFeature.category}
                    </span>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                      {selectedFeature.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                    Key Capabilities
                  </h4>
                  <ul className="space-y-2.5">
                    {selectedFeature.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-200">
                        <CheckCircle2 className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Available for:</span>
                    {selectedFeature.roles.map((r) => (
                      <span
                        key={r}
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-500/25"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                  <Link
                    to="/register"
                    onClick={() => setSelectedFeature(null)}
                    className="btn-primary text-xs px-4 py-2 inline-flex items-center gap-1.5"
                  >
                    Get Started <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })()}
        </Modal>

        {/* Pricing Plan Details Modal */}
        <Modal
          isOpen={Boolean(selectedPlan)}
          onClose={() => setSelectedPlan(null)}
          title={selectedPlan ? `${selectedPlan.name} Plan Details` : 'Plan Details'}
          size="md"
        >
          {selectedPlan && (
            <div className="space-y-5">
              <div className="flex items-baseline justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedPlan.name} Plan</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{selectedPlan.billingNote}</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">{selectedPlan.price}</span>
                  {selectedPlan.price !== 'Custom' && (
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">/user/mo</span>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-300">{selectedPlan.desc}</p>

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Included in {selectedPlan.name}
                </h4>
                {[...selectedPlan.features, ...(selectedPlan.details || [])].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-200">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="btn-secondary text-sm px-4 py-2"
                >
                  Close
                </button>
                <Link
                  to="/register"
                  onClick={() => setSelectedPlan(null)}
                  className="btn-primary text-sm px-5 py-2 inline-flex items-center gap-1.5"
                >
                  Start {selectedPlan.name} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </Modal>
      </div>
    )}
  </>
);
}
