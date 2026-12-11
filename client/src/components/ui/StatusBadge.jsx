export default function StatusBadge({ status, type = 'default' }) {
  const styles = {
    // Task statuses
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    review: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    // Project statuses
    planning: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    on_hold: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    // Priority
    low: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    // Leave
    approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    // Attendance
    present: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    absent: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    half_day: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    late: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    on_leave: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    // Roles
    admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    team_leader: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    employee: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };

  const labels = {
    in_progress: 'In Progress',
    on_hold: 'On Hold',
    team_leader: 'Team Leader',
    half_day: 'Half Day',
    on_leave: 'On Leave',
  };

  const style = styles[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  const label = labels[status] || status?.charAt(0).toUpperCase() + status?.slice(1);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}
