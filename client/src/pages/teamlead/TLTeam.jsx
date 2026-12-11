import { useState, useEffect } from 'react';
import { Users, Mail, Briefcase, ListTodo } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { teamService, taskService } from '../../services/api';

const TLTeam = () => {
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [memberTasks, setMemberTasks] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await teamService.getMyTeam();
      const teamData = res.data?.team || res.data;
      setTeam(teamData);
      const membersList = teamData?.members || [];
      setMembers(membersList);

      // Fetch task counts for each member
      const tasksRes = await taskService.getAll();
      const allTasks = tasksRes.data?.tasks || tasksRes.data || [];
      const taskCounts = {};
      membersList.forEach(m => {
        const memberId = m.user?.id || m.user?._id || m.id || m._id;
        taskCounts[memberId] = allTasks.filter(
          t => (t.assigned_to?.id || t.assigned_to?._id || t.assigned_to) === memberId
        ).length;
      });
      setMemberTasks(taskCounts);
    } catch (error) {
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (member) => {
    const user = member.user || member;
    const first = user.first_name?.charAt(0) || '';
    const last = user.last_name?.charAt(0) || '';
    return (first + last).toUpperCase() || '?';
  };

  const getFullName = (member) => {
    const user = member.user || member;
    return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Unknown';
  };

  const getEmail = (member) => {
    const user = member.user || member;
    return user.email || '—';
  };

  const getPosition = (member) => {
    return member.position || member.user?.position || member.role || '—';
  };

  const getAvatarColor = (index) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
      'bg-indigo-500', 'bg-teal-500', 'bg-orange-500', 'bg-cyan-500'
    ];
    return colors[index % colors.length];
  };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      {/* Team Header */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <Users className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {team?.name || 'My Team'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">
              {team?.description || `${members.length} team members`}
            </p>
          </div>
          <div className="ml-auto">
            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">{members.length}</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">Members</p>
          </div>
        </div>
      </div>

      {/* Members Grid */}
      {members.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No team members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {members.map((member, index) => {
            const memberId = member.user?.id || member.user?._id || member.id || member._id;
            return (
              <div key={memberId || index} className="card p-6 text-center hover:shadow-lg transition-shadow">
                {/* Avatar */}
                <div className={`w-16 h-16 ${getAvatarColor(index)} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  {(member.user || member).avatar ? (
                    <img
                      src={(member.user || member).avatar}
                      alt={getFullName(member)}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-white">{getInitials(member)}</span>
                  )}
                </div>

                {/* Name */}
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {getFullName(member)}
                </h3>

                {/* Position */}
                <div className="flex items-center justify-center gap-1 mt-1">
                  <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">{getPosition(member)}</span>
                </div>

                {/* Email */}
                <div className="flex items-center justify-center gap-1 mt-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-sm text-gray-500 dark:text-gray-400 truncate">{getEmail(member)}</span>
                </div>

                {/* Task Count */}
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center justify-center gap-2">
                    <ListTodo className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {memberTasks[memberId] || 0} Tasks
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TLTeam;
