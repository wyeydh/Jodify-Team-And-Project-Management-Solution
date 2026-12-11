import { useState, useEffect } from 'react';
import { attendanceService } from '../../services/api';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { formatDate, formatTime, formatFullDate } from '../../utils/dateUtils';
import { CalendarCheck, LogIn, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmpAttendance() {
  const [history, setHistory] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadAttendance = async () => {
    try {
      const [todayRes, historyRes] = await Promise.all([
        attendanceService.getToday(),
        attendanceService.getMy()
      ]);
      setToday(todayRes.data);
      setHistory(historyRes.data || []);
    } catch {
      toast.error('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.checkIn();
      toast.success(res.data.message || 'Checked in successfully');
      loadAttendance();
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
      toast.success(res.data.message || 'Checked out successfully');
      loadAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance</h1>
        <p className="text-gray-500 text-sm">Log daily punch-in & check past records</p>
      </div>

      {/* Action banner */}
      <div className="card bg-gradient-to-r from-primary-900/10 via-primary-800/5 to-transparent border-primary-200 dark:border-primary-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-600 text-white flex items-center justify-center">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Today: {formatFullDate()}
              </p>
              <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                {today?.check_in
                  ? `Checked in at ${formatTime(today.check_in)}${
                      today.check_out ? ` • Checked out at ${formatTime(today.check_out)}` : ''
                    }`
                  : 'You have not checked in yet today'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!today?.check_in ? (
              <button
                onClick={handleCheckIn}
                disabled={actionLoading}
                className="btn-primary flex items-center gap-2 px-6 py-2.5"
              >
                <LogIn className="w-4 h-4" /> Check In Now
              </button>
            ) : !today?.check_out ? (
              <button
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="btn-secondary flex items-center gap-2 px-6 py-2.5"
              >
                <LogOut className="w-4 h-4" /> Check Out
              </button>
            ) : (
              <span className="px-4 py-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium">
                Completed for Today
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="card">
        <h3 className="font-semibold text-lg mb-4">Attendance History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Check In</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Check Out</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Working Hours</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => {
                let duration = '-';
                if (record.check_in && record.check_out) {
                  const diff = new Date(record.check_out) - new Date(record.check_in);
                  const hours = Math.floor(diff / 3600000);
                  const mins = Math.floor((diff % 3600000) / 60000);
                  duration = `${hours}h ${mins}m`;
                }

                return (
                  <tr key={record.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4 font-medium">{formatDate(record.date)}</td>
                    <td className="py-3 px-4 text-gray-500">
                      {formatTime(record.check_in)}
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {formatTime(record.check_out)}
                    </td>
                    <td className="py-3 px-4 text-gray-500">{duration}</td>
                    <td className="py-3 px-4"><StatusBadge status={record.status} /></td>
                  </tr>
                );
              })}
              {history.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">No attendance history found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
