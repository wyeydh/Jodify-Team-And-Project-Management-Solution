import { useState, useEffect } from 'react';
import { FolderKanban, Calendar, Users, Eye, ChevronRight, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { projectService, taskService } from '../../services/api';

const STATUS_OPTIONS = ['planning', 'in_progress', 'on_hold', 'completed'];

const TLProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await projectService.getAll();
      setProjects(res.data?.projects || res.data || []);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleViewProject = async (project) => {
    setSelectedProject(project);
    setShowModal(true);
    setTasksLoading(true);
    try {
      const res = await taskService.getAll({ project_id: project.id || project._id });
      setProjectTasks(res.data?.tasks || res.data || []);
    } catch (error) {
      toast.error('Failed to load project tasks');
    } finally {
      setTasksLoading(false);
    }
  };

  const handleStatusUpdate = async (projectId, newStatus) => {
    try {
      setUpdatingStatus(projectId);
      await projectService.update(projectId, { status: newStatus });
      toast.success('Project status updated');
      setProjects(prev =>
        prev.map(p => (p.id || p._id) === projectId ? { ...p, status: newStatus } : p)
      );
      if ((selectedProject?.id || selectedProject?._id) === projectId) {
        setSelectedProject(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const getProgress = (project) => {
    return project.progress || 0;
  };

  const filtered = projects.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Projects</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{projects.length} projects assigned</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 w-full sm:w-64"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderKanban className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No projects found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map(project => {
            const projectId = project.id || project._id;
            return (
            <div key={projectId} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate flex-1">
                  {project.name}
                </h3>
                <StatusBadge status={project.status} />
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                {project.description || 'No description'}
              </p>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Progress</span>
                  <span className="font-medium text-gray-900 dark:text-white">{getProgress(project)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getProgress(project)}%` }}
                  />
                </div>
              </div>

              {/* Info */}
              <div className="space-y-2 mb-4">
                {project.team && (
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{project.team?.name || 'No team'}</span>
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{formatDate(project.start_date)} — {formatDate(project.end_date)}</span>
                </div>
              </div>

              {/* Status Update */}
              <div className="mb-4">
                <select
                  value={project.status}
                  onChange={(e) => handleStatusUpdate(projectId, e.target.value)}
                  disabled={updatingStatus === projectId}
                  className="input-field text-sm w-full"
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => handleViewProject(project)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
            </div>
            );
          })}
        </div>
      )}

      {/* Project Detail Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedProject(null); }}
        title={selectedProject?.name || 'Project Details'}
        size="lg"
      >
        {selectedProject && (
          <div className="space-y-6">
            <div>
              <p className="text-gray-600 dark:text-gray-300">{selectedProject.description}</p>
              <div className="flex flex-wrap gap-3 mt-3">
                <StatusBadge status={selectedProject.status} />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(selectedProject.start_date)} — {formatDate(selectedProject.end_date)}
                </span>
              </div>
            </div>

            {/* Progress */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-gray-900 dark:text-white">{getProgress(selectedProject)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className="bg-blue-500 h-2.5 rounded-full"
                  style={{ width: `${getProgress(selectedProject)}%` }}
                />
              </div>
            </div>

            {/* Tasks List */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Tasks ({projectTasks.length})
              </h3>
              {tasksLoading ? (
                <LoadingSkeleton />
              ) : projectTasks.length > 0 ? (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {projectTasks.map(task => (
                    <div
                      key={task.id || task._id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{task.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {task.assignee_name || `${task.assigned_to?.first_name || ''} ${task.assigned_to?.last_name || ''}`.trim() || 'Unassigned'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={task.priority} />
                        <StatusBadge status={task.status} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-4">No tasks in this project</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TLProjects;
