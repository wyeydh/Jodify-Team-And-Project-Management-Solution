import { useState, useEffect } from 'react';
import { leaveService } from '../../services/api';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { formatDate } from '../../utils/dateUtils';
import { Plus, CalendarOff } from 'lucide-react';
import toast from 'react-hot-toast';

const LEAVE_TYPES = [
  { id: 'sick', label: 'Sick Leave' },
  { id: 'casual', label: 'Casual Leave' },
  { id: 'annual', label: 'Annual Leave' },
  { id: 'maternity', label: 'Maternity Leave' },
  { id: 'paternity', label: 'Paternity Leave' },
  { id: 'unpaid', label: 'Unpaid Leave' }
];

export default function EmpLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    leave_type: 'casual',
    start_date: '',
    end_date: '',
    reason: ''
  });

  const loadLeaves = async () => {
    try {
      const res = await leaveService.getMyLeaves();
      setLeaves(res.data || []);
    } catch {
      toast.error('Failed to load leave records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.start_date || !form.end_date) return toast.error('Please select valid start and end dates');
    setSubmitting(true);
    try {
      await leaveService.create(form);
      toast.success('Leave request submitted successfully');
      setModalOpen(false);
      setForm({ leave_type: 'casual', start_date: '', end_date: '', reason: '' });
      loadLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leave Requests</h1>
          <p className="text-gray-500 text-sm">Apply for leave and monitor approval status</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Apply for Leave
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500">Leave Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Start Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">End Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Reason</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Reviewed By</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-4 font-medium capitalize">{l.leave_type}</td>
                  <td className="py-3 px-4 text-gray-500">{formatDate(l.start_date)}</td>
                  <td className="py-3 px-4 text-gray-500">{formatDate(l.end_date)}</td>
                  <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{l.reason || '-'}</td>
                  <td className="py-3 px-4"><StatusBadge status={l.status} /></td>
                  <td className="py-3 px-4 text-gray-500">{l.approved_by_name || '-'}</td>
                </tr>
              ))}
              {leaves.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    No leave requests found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Apply for Leave">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Leave Type *</label>
            <select
              value={form.leave_type}
              onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
              className="input-field"
            >
              {LEAVE_TYPES.map((lt) => (
                <option key={lt.id} value={lt.id}>{lt.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date *</label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Date *</label>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reason</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="State the reason for leave..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
