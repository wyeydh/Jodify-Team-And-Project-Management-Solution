import RoleLoader from './RoleLoader';

/**
 * SkeletonLoader.jsx
 * Now connects every sub-feature (Users, Departments, Teams, Projects, Tasks,
 * Leaves, Reports, Attendance, Profile) across Admin, Team Leader, and Employee
 * to the high-tech Percentage (%) Loader.
 */
export default function SkeletonLoader({ type = 'table', title = 'Loading Feature Data...' }) {
  // Map type to user-friendly title
  const titles = {
    table: 'Synchronizing Database Records...',
    stats: 'Calculating Metrics & Analytics...',
    projects: 'Loading Active Projects...',
    cards: 'Loading Active Projects...',
    tasks: 'Loading Kanban Task Board...',
    kanban: 'Loading Kanban Task Board...',
    chart: 'Compiling Interactive Charts...',
    profile: 'Loading User Profile & Security Settings...'
  };

  const displayTitle = titles[type] || title;

  return (
    <div className="w-full py-8">
      <RoleLoader title={displayTitle} />
    </div>
  );
}
