import { useState, useEffect, useCallback } from 'react';
import { Search, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { leaveService } from '../../services/api';

const LEAVE_STATUSES = ['pending', 'approved', 'rejected'];

const ManageLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [processingAction, setProcessingAction] = useState(null);

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const response = await leaveService.getAll();
      setLeaves(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const getEmployeeName = (leave) => {
    if (leave.user_name) return leave.user_name;
    if (leave.user_id && typeof leave.user_id === 'object') {
      return `${leave.user_id.first_name} ${leave.user_id.last_name}`;
    }
    return '—';
  };

  const filteredLeaves = leaves.filter((leave) => {
    const employeeName = getEmployeeName(leave);
    const matchesSearch = employeeName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || leave.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (leaveId) => {
    setProcessingAction({ id: leaveId, action: 'approve' });
    try {
      await leaveService.approve(leaveId);
      toast.success('Leave request approved');
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve leave');
    } finally {
      setProcessingAction(null);
    }
  };

  const handleReject = async (leaveId) => {
    setProcessingAction({ id: leaveId, action: 'reject' });
    try {
      await leaveService.reject(leaveId);
      toast.success('Leave request rejected');
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject leave');
    } finally {
      setProcessingAction(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Leaves</h1>
        <LoadingSkeleton count={5} type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Leaves</h1>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by employee name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="">All Statuses</option>
            {LEAVE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Start</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">End</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reason</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredLeaves.length > 0 ? (
                filteredLeaves.map((leave) => {
                  const empName = getEmployeeName(leave);
                  const initials = empName !== '—' ? empName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
                  return (
                  <tr key={leave.id || leave._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
                          {initials}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {empName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 capitalize">
                      {leave.leave_type || leave.type || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {leave.start_date ? new Date(leave.start_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {leave.end_date ? new Date(leave.end_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">
                      {leave.reason || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={leave.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {leave.status === 'pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleApprove(leave.id || leave._id)}
                            disabled={processingAction?.id === (leave.id || leave._id)}
                            className="p-1.5 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Approve"
                          >
                            {processingAction?.id === (leave.id || leave._id) && processingAction?.action === 'approve' ? (
                              <Loader2 className="w-5 h-5 animate-spin text-green-500" />
                            ) : (
                              <CheckCircle className="w-5 h-5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleReject(leave.id || leave._id)}
                            disabled={processingAction?.id === (leave.id || leave._id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Reject"
                          >
                            {processingAction?.id === (leave.id || leave._id) && processingAction?.action === 'reject' ? (
                              <Loader2 className="w-5 h-5 animate-spin text-red-500" />
                            ) : (
                              <XCircle className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No leave requests found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageLeaves;
