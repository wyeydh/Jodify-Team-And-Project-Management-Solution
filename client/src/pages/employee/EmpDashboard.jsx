import { useState, useEffect } from 'react';
import { dashboardService, attendanceService, taskService } from '../../services/api';
import StatsCard from '../../components/dashboard/StatsCard';
import StatusBadge from '../../components/ui/StatusBadge';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import PageLoader from '../../components/ui/PageLoader';
import RoleLoader from '../../components/ui/RoleLoader';
import ButtonLoader from '../../components/ui/ButtonLoader';
import { ListTodo, CheckCircle2, Clock, FolderKanban, LogIn, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmpDashboard() {
  const [stats, setStats] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = async () => {
    try {
      const [statsRes, attRes, tasksRes] = await Promise.all([
        dashboardService.getStats(),
        attendanceService.getToday(),
        taskService.getAll({ limit: 5 }),
        new Promise((r) => setTimeout(r, 450)),
      ]);
      setStats(statsRes.data);
      setTodayAttendance(attRes.data);
      setRecentTasks(tasksRes.data.tasks || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.checkIn();
      toast.success(res.data.message || 'Checked in successfully!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.checkOut();
      toast.success(res.data.message || 'Checked out successfully!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !stats) {
    return <RoleLoader role="employee" title="Employee Workspace" />;
  }

  return (
    <PageLoader>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Employee Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your tasks, projects and daily attendance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="My Tasks" value={stats?.myTasks || 0} icon={ListTodo} color="primary" />
        <StatsCard title="Completed Tasks" value={stats?.completedTasks || 0} icon={CheckCircle2} color="green" />
        <StatsCard title="Pending Tasks" value={stats?.pendingTasks || 0} icon={Clock} color="orange" />
        <StatsCard title="My Projects" value={stats?.myProjects || 0} icon={FolderKanban} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance card */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Attendance</h2>
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 dark:text-gray-400">Date</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 dark:text-gray-400">Check-in</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {todayAttendance?.check_in ? new Date(todayAttendance.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Not yet'}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 dark:text-gray-400">Check-out</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {todayAttendance?.check_out ? new Date(todayAttendance.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Not yet'}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 dark:text-gray-400">Status</span>
              <StatusBadge status={todayAttendance?.status || 'absent'} />
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            {!todayAttendance?.check_in ? (
              <ButtonLoader
                onClick={handleCheckIn}
                loading={actionLoading}
                loadingText="Punching in..."
                variant="primary"
                className="w-full"
                icon={LogIn}
              >
                Punch In Now
              </ButtonLoader>
            ) : !todayAttendance?.check_out ? (
              <ButtonLoader
                onClick={handleCheckOut}
                loading={actionLoading}
                loadingText="Punching out..."
                variant="secondary"
                className="w-full"
                icon={LogOut}
              >
                Punch Out
              </ButtonLoader>
            ) : (
              <p className="text-sm text-green-600 dark:text-green-400 font-medium text-center w-full py-2">
                ✓ Daily attendance completed
              </p>
            )}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Assigned Tasks</h2>
          <div className="space-y-3">
            {recentTasks.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No tasks assigned yet</p>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-lg border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800/40 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-3">
                    <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{task.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Project: {task.project_name || 'General'}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusBadge status={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PageLoader>
  );
}
