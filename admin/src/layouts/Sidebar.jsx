import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, UsersRound, FolderKanban, ListTodo,
  CalendarCheck, CalendarOff, Activity, ClipboardList, UserCircle, X,
  BarChart3, LogOut
} from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../constants/brand';

const adminLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/dashboard/users', icon: Users, label: 'Manage Users' },
  { to: '/dashboard/departments', icon: Building2, label: 'Departments' },
  { to: '/dashboard/teams', icon: UsersRound, label: 'Teams' },
  { to: '/dashboard/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/dashboard/tasks', icon: ListTodo, label: 'Tasks' },
  { to: '/dashboard/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/dashboard/leaves', icon: CalendarOff, label: 'Leave Requests' },
  { to: '/dashboard/reports', icon: BarChart3, label: 'Reports' },
  { to: '/dashboard/activities', icon: Activity, label: 'Activity Logs' },
  { to: '/dashboard/profile', icon: UserCircle, label: 'Profile' },
];

const tlLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/dashboard/tl-projects', icon: FolderKanban, label: 'My Projects' },
  { to: '/dashboard/tl-tasks', icon: ListTodo, label: 'Manage Tasks' },
  { to: '/dashboard/tl-team', icon: UsersRound, label: 'My Team' },
  { to: '/dashboard/tl-reports', icon: BarChart3, label: 'Reports' },
  { to: '/dashboard/leaves', icon: CalendarOff, label: 'Leave Requests' },
];

const empLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/dashboard/my-tasks', icon: ListTodo, label: 'My Tasks' },
  { to: '/dashboard/my-projects', icon: FolderKanban, label: 'My Projects' },
  { to: '/dashboard/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/dashboard/my-leaves', icon: CalendarOff, label: 'Leave Requests' },
  { to: '/dashboard/profile', icon: UserCircle, label: 'Profile' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout, isLoggingOut } = useAuth();

  const links = user?.role === 'admin' ? adminLinks :
                user?.role === 'team_leader' ? tlLinks : empLinks;

  const roleLabel = user?.role === 'admin' ? 'Administrator' :
                    user?.role === 'team_leader' ? 'Team Leader' : 'Employee';

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-full w-72 bg-white dark:bg-gray-900 border-r border-gray-200
        dark:border-gray-800 transform transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2.5">
          <img src={BRAND_LOGO} alt={BRAND_NAME} className="w-8 h-8 rounded-lg shadow-sm" />
          <span className="text-xl font-bold text-primary-600 dark:bg-gradient-to-r dark:from-white dark:via-primary-300 dark:to-amber-300 dark:bg-clip-text dark:text-transparent">
            Jodify
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-500/25">
            Admin
          </span>
        </div>
        <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center">
            <span className="text-primary-700 dark:text-primary-400 font-semibold text-sm">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{roleLabel}</p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
        <button
          onClick={logout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-transparent hover:border-red-900/30 transition-all duration-200 disabled:opacity-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
        <p className="text-[11px] text-gray-500 text-center font-medium">Jodify v1.0</p>
      </div>
    </aside>
  );
}
