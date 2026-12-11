import { useState, useEffect } from 'react';
import { FolderKanban, Users, ListTodo, CheckCircle2, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import toast from 'react-hot-toast';
import StatsCard from '../../components/dashboard/StatsCard';
import StatusBadge from '../../components/ui/StatusBadge';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import PageLoader from '../../components/ui/PageLoader';
import RoleLoader from '../../components/ui/RoleLoader';
import { dashboardService, taskService } from '../../services/api';

const COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981'];

const TLDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, tasksRes] = await Promise.all([
        dashboardService.getStats(),
        taskService.getAll({ limit: 5, sort: '-createdAt' }),
        new Promise((r) => setTimeout(r, 450)),
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data?.tasks || tasksRes.data || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusChartData = () => {
    if (!stats) return [];
    return [
      { name: 'Pending', value: stats.pendingTasks || 0 },
      { name: 'In Progress', value: stats.inProgressTasks || 0 },
      { name: 'Review', value: stats.pendingReview ?? stats.reviewTasks ?? 0 },
      { name: 'Completed', value: stats.completedTasks || 0 }
    ].filter(d => d.value > 0);
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  if (loading && !stats) {
    return <RoleLoader role="team_leader" title="Team Leader Dashboard" />;
  }

  return (
    <PageLoader>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Leader Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your team's progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="My Projects"
          value={stats?.myProjects ?? stats?.totalProjects ?? 0}
          icon={FolderKanban}
          color="blue"
        />
        <StatsCard
          title="Team Members"
          value={stats?.teamMembers || 0}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Assigned Tasks"
          value={stats?.assignedTasks ?? stats?.totalTasks ?? 0}
          icon={ListTodo}
          color="amber"
        />
        <StatsCard
          title="Completed Tasks"
          value={stats?.completedTasks || 0}
          icon={CheckCircle2}
          color="green"
        />
        <StatsCard
          title="Pending Review"
          value={stats?.pendingReview ?? stats?.reviewTasks ?? 0}
          icon={Clock}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Task Status Distribution</h2>
          {getStatusChartData().length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getStatusChartData()}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getStatusChartData().map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              No task data available
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Tasks</h2>
          <div className="space-y-3">
            {recentTasks.length > 0 ? recentTasks.map(task => (
              <div
                key={task.id || task._id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {task.assignee_name || `${task.assigned_to?.first_name || ''} ${task.assigned_to?.last_name || ''}`.trim() || 'Unassigned'} • Due {formatDate(task.due_date)}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            )) : (
              <p className="text-gray-400 text-center py-8">No recent tasks</p>
            )}
          </div>
        </div>
      </div>
    </PageLoader>
  );
};

export default TLDashboard;
