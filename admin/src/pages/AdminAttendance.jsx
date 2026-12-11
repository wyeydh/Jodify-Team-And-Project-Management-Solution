import { useState, useEffect, useCallback } from 'react';
import { CalendarCheck, Search, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { attendanceService } from '../services/api';
import { formatDate, formatTime } from '../utils/dateUtils';

export default function AdminAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const fetchAttendance = useCallback(async () => {
    try {
      setLoading(true);
      const res = await attendanceService.getAll(dateFilter ? { date: dateFilter } : {});
      setRecords(res.data?.attendance || res.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const filtered = records.filter((r) => {
    const name = (r.user_name || `${r.first_name || ''} ${r.last_name || ''}`).toLowerCase();
    return name.includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Company Attendance</h1>
        <LoadingSkeleton count={5} type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-primary-400" />
            Company Attendance
          </h1>
          <p className="text-sm text-gray-400 mt-1">Monitor employee daily check-ins &amp; check-outs</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by employee name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field sm:w-48"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Employee</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.length > 0 ? (
                filtered.map((rec, idx) => (
                  <tr key={rec.id || idx} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">
                      {rec.user_name || `${rec.first_name || ''} ${rec.last_name || ''}`.trim() || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{formatDate(rec.date)}</td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {rec.check_in ? formatTime(rec.check_in) : '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {rec.check_out ? formatTime(rec.check_out) : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={rec.status || 'present'} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    No attendance records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
