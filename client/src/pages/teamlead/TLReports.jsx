import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from 'recharts';
import { FileBarChart, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import StatusBadge from '../../components/ui/StatusBadge';
import { taskService, projectService, teamService } from '../../services/api';

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981'];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(15, 23, 42, 0.96)',
  border: '1px solid rgba(71, 85, 105, 0.6)',
  borderRadius: '10px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
  color: '#f8fafc',
  padding: '10px 14px',
};

const TLReports = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectsRes, teamRes] = await Promise.all([
        taskService.getAll(),
        projectService.getAll(),
        teamService.getMyTeam()
      ]);
      setTasks(tasksRes.data?.tasks || tasksRes.data || []);
      setProjects(projectsRes.data?.projects || projectsRes.data || []);
      const teamData = teamRes.data?.team || teamRes.data;
      setMembers(teamData?.members || []);
    } catch (error) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusDistribution = () => {
    const counts = { pending: 0, in_progress: 0, review: 0, completed: 0 };
    tasks.forEach(t => {
      if (counts.hasOwnProperty(t.status)) counts[t.status]++;
    });
    return [
      { name: 'Pending', value: counts.pending },
      { name: 'In Progress', value: counts.in_progress },
      { name: 'Review', value: counts.review },
      { name: 'Completed', value: counts.completed }
    ].filter(d => d.value > 0);
  };

  const getMemberTaskStats = () => {
    return members.map(m => {
      const user = m.user || m;
      const memberId = user.id || user._id;
      const memberTasks = tasks.filter(t => (t.assigned_to?.id || t.assigned_to?._id || t.assigned_to) === memberId);
      return {
        name: `${user.first_name || ''} ${user.last_name?.charAt(0) || ''}`.trim(),
        total: memberTasks.length,
        completed: memberTasks.filter(t => t.status === 'completed').length,
        in_progress: memberTasks.filter(t => t.status === 'in_progress').length,
        pending: memberTasks.filter(t => t.status === 'pending').length
      };
    }).filter(m => m.total > 0);
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Reports</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Performance and progress overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <FileBarChart className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalTasks}</p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedTasks}</p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{completionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Pie Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Task Status Distribution</h2>
          {getStatusDistribution().length > 0 ? (
            <div className="relative h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={getStatusDistribution()}
                    cx="50%"
                    cy="50%"
                    innerRadius={66}
                    outerRadius={104}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {getStatusDistribution().map((_, i) => (
                      <Cell key={`cell-${i}`} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={{ color: '#e2e8f0', fontSize: '13px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600, marginBottom: '4px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{completionRate}%</span>
                <span className="text-[11px] text-gray-400 uppercase tracking-wider">Done</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">No data</div>
          )}
        </div>

        {/* Member Task Stats Bar Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tasks Per Member</h2>
          {getMemberTaskStats().length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getMemberTaskStats()} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(148, 163, 184, 0.2)' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)', radius: 6 }}
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={{ fontSize: '13px', padding: '2px 0' }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 600, marginBottom: '6px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '13px' }} />
                <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} activeBar={{ fill: '#34d399', stroke: '#10b981', strokeWidth: 1 }} />
                <Bar dataKey="in_progress" name="In Progress" fill="#3b82f6" radius={[4, 4, 0, 0]} activeBar={{ fill: '#60a5fa', stroke: '#3b82f6', strokeWidth: 1 }} />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} activeBar={{ fill: '#fbbf24', stroke: '#f59e0b', strokeWidth: 1 }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">No data</div>
          )}
        </div>
      </div>

      {/* Project Progress */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Project Progress</h2>
        <div className="space-y-4">
          {projects.length > 0 ? projects.map(project => (
            <div key={project.id || project._id} className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{project.name}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={project.status} />
                    <span className="text-sm text-gray-500">{project.progress || 0}%</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${project.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          )) : (
            <p className="text-gray-400 text-center py-4">No projects</p>
          )}
        </div>
      </div>

      {/* Member Performance Table */}
      <div className="card overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Member Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Member</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Tasks</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completed</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">In Progress</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pending</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {members.map((m, index) => {
                const user = m.user || m;
                const memberId = user.id || user._id;
                const memberTasks = tasks.filter(t => (t.assigned_to?.id || t.assigned_to?._id || t.assigned_to) === memberId);
                const completed = memberTasks.filter(t => t.status === 'completed').length;
                const inProgress = memberTasks.filter(t => t.status === 'in_progress').length;
                const pending = memberTasks.filter(t => t.status === 'pending').length;
                const rate = memberTasks.length > 0 ? Math.round((completed / memberTasks.length) * 100) : 0;

                return (
                  <tr key={memberId || index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">
                            {(user.first_name?.charAt(0) || '') + (user.last_name?.charAt(0) || '')}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.first_name} {user.last_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">{memberTasks.length}</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">{completed}</td>
                    <td className="px-6 py-4 text-center text-sm text-blue-600">{inProgress}</td>
                    <td className="px-6 py-4 text-center text-sm text-yellow-600">{pending}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-sm font-medium ${rate >= 70 ? 'text-green-600' : rate >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {rate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TLReports;
