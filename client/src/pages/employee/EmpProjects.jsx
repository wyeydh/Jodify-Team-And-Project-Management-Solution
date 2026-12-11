import { useState, useEffect } from 'react';
import { projectService } from '../../services/api';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { FolderKanban, Calendar, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmpProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  const loadProjects = async () => {
    try {
      const res = await projectService.getAll({ limit: 50 });
      setProjects(res.data.projects || []);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openProjectDetails = async (id) => {
    try {
      const res = await projectService.getById(id);
      setSelectedProject(res.data);
    } catch {
      toast.error('Failed to load project details');
    }
  };

  if (loading) return <LoadingSkeleton type="cards" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Projects</h1>
        <p className="text-gray-500 text-sm">Projects you and your team are working on</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => openProjectDetails(p.id)}
            className="card hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <FolderKanban className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <StatusBadge status={p.status} />
              </div>

              <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{p.name}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description || 'No description.'}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{p.progress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600 rounded-full transition-all"
                    style={{ width: `${p.progress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {p.team_name || 'Team'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {p.end_date ? new Date(p.end_date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Ongoing'}
                </span>
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-gray-400 col-span-full text-center py-12">No projects assigned</p>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.name || 'Project Details'}
        size="lg"
      >
        {selectedProject && (
          <div className="space-y-4 text-sm">
            <p className="text-gray-700 dark:text-gray-300">{selectedProject.description}</p>
            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60">
              <div>
                <p className="text-xs text-gray-400">Manager</p>
                <p className="font-medium">{selectedProject.manager_name || 'Not assigned'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Team</p>
                <p className="font-medium">{selectedProject.team_name || 'Not assigned'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Status</p>
                <StatusBadge status={selectedProject.status} />
              </div>
              <div>
                <p className="text-xs text-gray-400">Priority</p>
                <StatusBadge status={selectedProject.priority} />
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-2">Project Tasks ({selectedProject.tasks?.length || 0})</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedProject.tasks?.map((t) => (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-lg border border-gray-100 dark:border-gray-800 flex justify-between items-center text-xs"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{t.title}</p>
                      <p className="text-gray-400">{t.assignee_name || 'Unassigned'}</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
