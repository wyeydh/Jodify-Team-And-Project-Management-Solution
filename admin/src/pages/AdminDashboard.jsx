import { useState, useEffect, useCallback } from 'react';
import RoleLoader from '../components/ui/RoleLoader';
import {
  Users,
  UsersRound,
  Building2,
  FolderKanban,
  CheckCircle2,
  ListTodo,
  Clock,
  Activity,
  TrendingUp,
  Layers,
  AlertTriangle,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import StatsCard from '../components/dashboard/StatsCard';
import PageLoader from '../components/ui/PageLoader';
import { dashboardService } from '../services/api';

const PROJECT_COLORS = {
  planning: '#8b5cf6',
  in_progress: '#3b82f6',
  on_hold: '#f59e0b',
  completed: '#10b981',
};

const PRIORITY_COLORS = {
  urgent: '#f43f5e',
  high: '#f59e0b',
  medium: '#3b82f6',
  low: '#10b981',
};

const ATTENDANCE_COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(15, 23, 42, 0.96)',
  border: '1px solid rgba(71, 85, 105, 0.6)',
  borderRadius: '12px',
  boxShadow: '0 16px 32px -8px rgba(0, 0, 0, 0.6)',
  color: '#f8fafc',
  padding: '10px 14px',
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const [response] = await Promise.all([
        dashboardService.getStats({ _t: Date.now() }),
        ...(!isManualRefresh ? [new Promise((r) => setTimeout(r, 450))] : []),
      ]);
      setStats(response.data);
      if (isManualRefresh) {
        toast.success('Dashboard data refreshed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats(false);
  }, [fetchStats]);

  if (loading && !stats) {
    return <RoleLoader role="admin" title="Admin Command Center" />;
  }

  const statsCards = [
    {
      title: 'Total Employees',
      value: stats?.totalEmployees || 0,
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Team Leaders',
      value: stats?.totalTeamLeaders ?? stats?.teamLeaders ?? 0,
      icon: UsersRound,
      color: 'indigo',
    },
    {
      title: 'Departments',
      value: stats?.totalDepartments ?? stats?.departments ?? 0,
      icon: Building2,
      color: 'purple',
    },
    {
      title: 'Active Projects',
      value: stats?.activeProjects || 0,
      icon: FolderKanban,
      color: 'green',
    },
    {
      title: 'Completed Projects',
      value: stats?.completedProjects || 0,
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      title: 'Pending Tasks',
      value: stats?.pendingTasks || 0,
      icon: ListTodo,
      color: 'amber',
    },
  ];

  const monthlyData = (stats?.monthlyPerformance || stats?.monthlyStats || []).map((m) => ({
    month: m.month ? new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) : '',
    total: parseInt(m.total || 0, 10),
    completed: parseInt(m.completed || 0, 10),
  }));

  const projectHealthData = (stats?.projectStatusBreakdown || []).map((p) => ({
    key: p.status,
    name: p.status ? p.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown',
    value: parseInt(p.count || 0, 10),
    color: PROJECT_COLORS[p.status] || '#64748b',
  }));
  const totalProjectsCount = projectHealthData.reduce((acc, item) => acc + item.value, 0);

  const priorityOrder = ['urgent', 'high', 'medium', 'low'];
  const priorityMap = {};
  (stats?.taskPriorityBreakdown || []).forEach((p) => {
    priorityMap[p.priority] = parseInt(p.count || 0, 10);
  });
  const priorityData = priorityOrder
    .filter((key) => priorityMap[key] !== undefined)
    .map((key) => ({
      key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      count: priorityMap[key],
      color: PRIORITY_COLORS[key] || '#3b82f6',
    }));

  const departmentData = (stats?.departmentBreakdown || []).map((d) => ({
    name: d.name,
    teams: parseInt(d.teams || 0, 10),
    members: parseInt(d.members || 0, 10),
  }));

  const attendanceData = (stats?.attendanceOverview || stats?.attendanceToday || []).map((a) => ({
    name: a.name || (a.status ? a.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown'),
    value: parseInt(a.value ?? a.count ?? 0, 10),
  }));

  const recentActivities = stats?.recentActivities || [];

  return (
    <PageLoader>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Command Center</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Real-time organizational KPIs, project health, workload &amp; velocity analytics
          </p>
        </div>
        <button
          onClick={() => fetchStats(true)}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2 self-start sm:self-auto disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((card) => (
          <StatsCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>

      {/* Enterprise Charts Row 1: Velocity AreaChart + Project Health Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Velocity & Completion */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Task Velocity &amp; Completion Trend
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                6-month organizational task creation vs. completion throughput
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {stats?.taskCompletionRate ?? 0}% Overall Rate
            </span>
          </div>
          <div className="h-80">
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalTasksGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="completedTasksGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.42} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ stroke: 'rgba(148, 163, 184, 0.35)', strokeWidth: 1, strokeDasharray: '4 4' }}
                    contentStyle={DARK_TOOLTIP_STYLE}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600, marginBottom: '6px' }}
                    itemStyle={{ fontSize: '13px', padding: '2px 0' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '13px' }} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Tasks"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#totalTasksGrad)"
                    activeDot={{ r: 6, fill: '#60a5fa', stroke: '#0f172a', strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#completedTasksGrad)"
                    activeDot={{ r: 6, fill: '#34d399', stroke: '#0f172a', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No monthly task data available yet
              </div>
            )}
          </div>
        </div>

        {/* Project Portfolio Health Donut */}
        <div className="card p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-500" />
              Project Portfolio Health
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Distribution across active delivery stages
            </p>
          </div>
          <div className="h-64 relative">
            {projectHealthData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectHealthData}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {projectHealthData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={DARK_TOOLTIP_STYLE}
                      itemStyle={{ color: '#e2e8f0', fontSize: '13px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{totalProjectsCount}</span>
                  <span className="text-xs text-gray-400 uppercase tracking-wider mt-0.5">Projects</span>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No project data available
              </div>
            )}
          </div>
          {projectHealthData.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-800/60">
              {projectHealthData.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-slate-800/40">
                  <span className="flex items-center gap-2 text-gray-300 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Enterprise Charts Row 2: Priority Workload + Department Distribution + Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Priority Distribution */}
        <div className="card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Task Priority Workload
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Backlog distribution by urgency tier
            </p>
          </div>
          <div className="h-64">
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#cbd5e1', fontWeight: 500 }} axisLine={false} tickLine={false} width={65} />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                    contentStyle={DARK_TOOLTIP_STYLE}
                    itemStyle={{ color: '#f8fafc', fontSize: '13px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" name="Tasks" radius={[0, 6, 6, 0]} barSize={22}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No priority data available
              </div>
            )}
          </div>
        </div>

        {/* Department Teams & Headcount */}
        <div className="card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              Department Staffing
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Teams &amp; assigned members per department
            </p>
          </div>
          <div className="h-64">
            {departmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData} barGap={4} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.08)', radius: 6 }}
                    contentStyle={DARK_TOOLTIP_STYLE}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600, marginBottom: '4px' }}
                    itemStyle={{ fontSize: '13px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '8px', fontSize: '12px' }} />
                  <Bar dataKey="members" name="Members" fill="#6366f1" radius={[4, 4, 0, 0]} activeBar={{ fill: '#818cf8' }} />
                  <Bar dataKey="teams" name="Teams" fill="#06b6d4" radius={[4, 4, 0, 0]} activeBar={{ fill: '#22d3ee' }} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No department staffing data
              </div>
            )}
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-500" />
              Today&apos;s Attendance
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Daily workforce check-in distribution
            </p>
          </div>
          <div className="h-64">
            {attendanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`att-${index}`} fill={ATTENDANCE_COLORS[index % ATTENDANCE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={DARK_TOOLTIP_STYLE}
                    itemStyle={{ color: '#e2e8f0', fontSize: '13px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm text-center px-4">
                <UserCheck className="w-8 h-8 text-gray-600 mb-2" />
                No attendance check-ins recorded today yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-500" />
          Recent Activities
        </h2>
        {recentActivities.length > 0 ? (
          <div className="space-y-3">
            {recentActivities.map((activity, index) => (
              <div
                key={activity.id || index}
                className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700/70 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {activity.action?.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      by {activity.user_name || 'System'}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                  {new Date(activity.created_at || activity.time).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No recent activities
          </p>
        )}
      </div>
    </PageLoader>
  );
};

export default AdminDashboard;
