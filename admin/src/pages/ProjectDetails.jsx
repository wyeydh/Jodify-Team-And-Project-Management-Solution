import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectService, userService, taskService } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Users, UserPlus, UserMinus, FolderKanban, Calendar,
  Clock, CheckCircle2, ListTodo, Plus, Activity, Edit3, Shield, Briefcase
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('members');

  // Add Member Modal State
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [memberRole, setMemberRole] = useState('Developer');
  const [addingMember, setAddingMember] = useState(false);

  // Remove Member Confirm
  const [removeUserId, setRemoveUserId] = useState(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  // Quick Task Create Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assigned_to: '',
    priority: 'medium',
    due_date: ''
  });
  const [savingTask, setSavingTask] = useState(false);

  const loadProject = async () => {
    try {
      const [projRes, usersRes] = await Promise.all([
        projectService.getById(id),
        userService.getAll({ limit: 100 })
      ]);
      setProject(projRes.data);
      setAllUsers(usersRes.data.users || []);
    } catch (err) {
      toast.error('Failed to load project details');
      navigate('/dashboard/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return toast.error('Please select an employee');
    setAddingMember(true);
    try {
      await projectService.addMember(id, { user_id: selectedUserId, role: memberRole });
      toast.success('Member assigned to project');
      setMemberModalOpen(false);
      setSelectedUserId('');
      loadProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!removeUserId) return;
    try {
      await projectService.removeMember(id, removeUserId);
      toast.success('Member removed from project');
      setConfirmRemoveOpen(false);
      setRemoveUserId(null);
      loadProject();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title) return toast.error('Task title is required');
    setSavingTask(true);
    try {
      await taskService.create({
        ...taskForm,
        project_id: id,
        assigned_to: taskForm.assigned_to || null
      });
      toast.success('Task created successfully');
      setTaskModalOpen(false);
      setTaskForm({ title: '', description: '', assigned_to: '', priority: 'medium', due_date: '' });
      loadProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSavingTask(false);
    }
  };

  if (loading) return <LoadingSkeleton />;
  if (!project) return null;

  // Filter users not already in the project
  const existingMemberIds = new Set((project.members || []).map((m) => m.id));
  const availableUsers = allUsers.filter((u) => !existingMemberIds.has(u.id));

  const completedTasks = (project.tasks || []).filter((t) => t.status === 'completed').length;
  const inProgressTasks = (project.tasks || []).filter((t) => t.status === 'in_progress').length;
  const pendingTasks = (project.tasks || []).filter((t) => t.status === 'pending').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/dashboard/projects')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary-600 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMemberModalOpen(true)}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <UserPlus className="w-4 h-4" /> Assign Member
          </button>
          <button
            onClick={() => setTaskModalOpen(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Project Overview Card */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300 font-bold uppercase tracking-wider">
                Project Details
              </span>
              <StatusBadge status={project.status} />
              <StatusBadge status={project.priority} />
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              {project.name}
            </h1>

            <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
              {project.description || 'No detailed project description provided.'}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap lg:flex-col gap-4 lg:w-64 flex-shrink-0 bg-gray-50 dark:bg-gray-800/40 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
            <div>
              <p className="text-xs text-gray-400 font-medium">Project Manager / TL</p>
              <p className="font-bold text-sm text-gray-900 dark:text-gray-100 mt-0.5">
                {project.manager_name || 'Unassigned'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Assigned Team</p>
              <p className="font-bold text-sm text-gray-900 dark:text-gray-100 mt-0.5">
                {project.team_name || 'Individual Members'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Timeline</p>
              <p className="font-bold text-xs text-gray-900 dark:text-gray-100 mt-0.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary-500" />
                {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'N/A'} -{' '}
                {project.end_date ? new Date(project.end_date).toLocaleDateString() : 'Ongoing'}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
          <div className="flex justify-between items-center text-xs font-semibold mb-2">
            <span className="text-gray-500 dark:text-gray-400">Total Completion Progress</span>
            <span className="text-primary-600 dark:text-primary-400 font-bold text-sm">{project.progress}%</span>
          </div>
          <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full"
            />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-5 text-center">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{project.members?.length || 0}</p>
              <p className="text-xs text-gray-500">Team Members</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
              <p className="text-lg font-bold text-primary-600">{project.tasks?.length || 0}</p>
              <p className="text-xs text-gray-500">Total Tasks</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
              <p className="text-lg font-bold text-emerald-600">{completedTasks}</p>
              <p className="text-xs text-gray-500">Completed Tasks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab('members')}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'members'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Users className="w-4 h-4" /> Project Members ({project.members?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'tasks'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <ListTodo className="w-4 h-4" /> Project Tasks ({project.tasks?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'activity'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Activity className="w-4 h-4" /> Activity History
        </button>
      </div>

      {/* Tab 1: Team Members Grid */}
      {activeTab === 'members' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
              Assigned Project Members
            </h3>
            <button
              onClick={() => setMemberModalOpen(true)}
              className="btn-primary text-xs flex items-center gap-1.5 py-2"
            >
              <UserPlus className="w-3.5 h-3.5" /> Assign Employee
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(project.members || []).map((m) => (
              <motion.div
                key={m.id}
                whileHover={{ y: -4 }}
                className="card p-5 hover:shadow-lg transition-all border border-gray-100 dark:border-gray-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary-500 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-md shadow-primary-500/20">
                    {m.first_name?.[0]}{m.last_name?.[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                      {m.first_name} {m.last_name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">{m.email}</p>
                    <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/80 text-primary-600 font-medium">
                      {m.project_role || m.position || 'Contributor'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setRemoveUserId(m.id);
                    setConfirmRemoveOpen(true);
                  }}
                  className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  title="Remove from project"
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              </motion.div>
            ))}

            {(!project.members || project.members.length === 0) && (
              <div className="col-span-full card p-10 text-center text-gray-400">
                <Users className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                <p className="font-medium text-sm">No individual employees assigned to this project yet.</p>
                <button
                  onClick={() => setMemberModalOpen(true)}
                  className="btn-primary mt-4 text-xs inline-flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Assign First Member
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Tab 2: Project Tasks */}
      {activeTab === 'tasks' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
              Project Task Backlog
            </h3>
            <button
              onClick={() => setTaskModalOpen(true)}
              className="btn-primary text-xs flex items-center gap-1.5 py-2"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Task
            </button>
          </div>

          <div className="card overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
                  <th className="text-left py-3.5 px-5 font-semibold text-gray-500">Task Title</th>
                  <th className="text-left py-3.5 px-5 font-semibold text-gray-500">Assigned To</th>
                  <th className="text-left py-3.5 px-5 font-semibold text-gray-500">Priority</th>
                  <th className="text-left py-3.5 px-5 font-semibold text-gray-500">Status</th>
                  <th className="text-left py-3.5 px-5 font-semibold text-gray-500">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {(project.tasks || []).map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3.5 px-5 font-medium text-gray-900 dark:text-white">
                      {t.title}
                    </td>
                    <td className="py-3.5 px-5 text-gray-500">
                      {t.assignee_name || 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge status={t.priority} />
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-5 text-gray-400 text-xs">
                      {t.due_date ? new Date(t.due_date).toLocaleDateString() : 'None'}
                    </td>
                  </tr>
                ))}

                {(!project.tasks || project.tasks.length === 0) && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400">
                      No tasks assigned to this project yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Tab 3: Activity History */}
      {activeTab === 'activity' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="card p-6"
        >
          <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6">
            Project Event & Audit Timeline
          </h3>

          <div className="space-y-4">
            {(project.activities || []).map((act) => (
              <div key={act.id} className="flex items-start gap-4 pb-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {act.user_name || 'System Operator'}
                    </p>
                    <span className="text-xs text-gray-400">
                      {new Date(act.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Action: <span className="font-mono text-primary-600">{act.action}</span>
                  </p>
                </div>
              </div>
            ))}

            {(!project.activities || project.activities.length === 0) && (
              <p className="text-sm text-gray-400 py-6 text-center">No specific activity history recorded yet.</p>
            )}
          </div>
        </motion.div>
      )}

      {/* Add Member Modal */}
      <Modal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title="Assign Employee to Project"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Select Employee *
            </label>
            <select
              required
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="input-field text-sm"
            >
              <option value="">-- Choose an employee --</option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.first_name} {u.last_name} ({u.email}) - {u.position || u.role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Project Role
            </label>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
              className="input-field text-sm"
            >
              <option value="Lead Developer">Lead Developer</option>
              <option value="Senior Developer">Senior Developer</option>
              <option value="Developer">Developer</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
              <option value="QA Engineer">QA Engineer</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
              <option value="Member">General Contributor</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addingMember || !selectedUserId}
              className="btn-primary"
            >
              {addingMember ? 'Assigning...' : 'Assign Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Task Create Modal */}
      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={`Add Task to "${project.name}"`}
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="e.g. Implement OAuth login"
              className="input-field text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Task details and scope..."
              className="input-field text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Assign to Project Member
              </label>
              <select
                value={taskForm.assigned_to}
                onChange={(e) => setTaskForm({ ...taskForm, assigned_to: e.target.value })}
                className="input-field text-sm"
              >
                <option value="">Unassigned</option>
                {(project.members || []).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.first_name} {m.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Priority
              </label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="input-field text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={taskForm.due_date}
              onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
              className="input-field text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTask}
              className="btn-primary"
            >
              {savingTask ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Remove Member Confirmation */}
      <ConfirmDialog
        isOpen={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        onConfirm={handleRemoveMember}
        title="Remove Member from Project"
        message="Are you sure you want to remove this employee from this project? They will no longer be assigned to project tasks."
      />
    </motion.div>
  );
}
