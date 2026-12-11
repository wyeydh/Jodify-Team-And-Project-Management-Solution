import { useState, useEffect } from 'react';
import { taskService } from '../../services/api';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { SearchBar } from '../../components/ui/DataTable';
import { LayoutGrid, List, MessageSquare, Send } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';

const STATUS_COLUMNS = [
  { id: 'pending', title: 'Pending', color: 'border-yellow-400' },
  { id: 'in_progress', title: 'In Progress', color: 'border-blue-400' },
  { id: 'review', title: 'Review', color: 'border-purple-400' },
  { id: 'completed', title: 'Completed', color: 'border-green-400' }
];

export default function EmpTasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [view, setView] = useState('kanban');
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadTasks = async () => {
    try {
      const res = await taskService.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
        limit: 100
      });
      setTasks(res.data.tasks || []);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [search, statusFilter]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId;
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === draggableId ? { ...t, status: newStatus } : t))
    );

    try {
      await taskService.updateStatus(draggableId, { status: newStatus });
      toast.success(`Task moved to ${newStatus.replace('_', ' ')}`);
    } catch (err) {
      toast.error('Failed to update task status');
      loadTasks();
    }
  };

  const openTaskDetails = async (task) => {
    try {
      const res = await taskService.getById(task.id);
      setSelectedTask(res.data);
    } catch {
      setSelectedTask(task);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    setSubmittingComment(true);
    try {
      await taskService.addComment(selectedTask.id, { comment: newComment });
      toast.success('Comment added');
      setNewComment('');
      // Reload comments
      const updated = await taskService.getById(selectedTask.id);
      setSelectedTask(updated.data);
    } catch (err) {
      toast.error('Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedTask) return;
    try {
      await taskService.updateStatus(selectedTask.id, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      setSelectedTask((prev) => ({ ...prev, status: newStatus }));
      loadTasks();
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Tasks</h1>
          <p className="text-gray-500 text-sm">View assignments, update status & submit work</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setView('kanban')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                view === 'kanban' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('table')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                view === 'table' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-44"
        >
          <option value="">All Statuses</option>
          {STATUS_COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      {view === 'kanban' ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {STATUS_COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.id);
              return (
                <div
                  key={col.id}
                  className={`bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border-t-4 ${col.color}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm">{col.title}</h3>
                    <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full font-medium">
                      {colTasks.length}
                    </span>
                  </div>

                  <Droppable droppableId={col.id}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="space-y-2.5 min-h-[300px]"
                      >
                        {colTasks.map((t, index) => (
                          <Draggable key={t.id} draggableId={t.id} index={index}>
                            {(prov) => (
                              <div
                                ref={prov.innerRef}
                                {...prov.draggableProps}
                                {...prov.dragHandleProps}
                                onClick={() => openTaskDetails(t)}
                                className="bg-white dark:bg-gray-800 rounded-lg p-3.5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-md transition-shadow"
                              >
                                <p className="font-medium text-sm text-gray-900 dark:text-gray-100">{t.title}</p>
                                <p className="text-xs text-gray-400 mt-1 truncate">{t.project_name || 'No project'}</p>
                                <div className="flex items-center justify-between mt-3">
                                  <StatusBadge status={t.priority} />
                                  {t.due_date && (
                                    <span className="text-xs text-gray-400">
                                      Due {new Date(t.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                        {colTasks.length === 0 && (
                          <p className="text-xs text-gray-400 text-center py-8">Drag tasks here</p>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-500">Task</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Project</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Priority</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => openTaskDetails(t)}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
                >
                  <td className="py-3 px-4 font-medium">{t.title}</td>
                  <td className="py-3 px-4 text-gray-500">{t.project_name || '-'}</td>
                  <td className="py-3 px-4"><StatusBadge status={t.priority} /></td>
                  <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                  <td className="py-3 px-4 text-gray-500">
                    {t.due_date ? new Date(t.due_date).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">No tasks found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Task Details Modal */}
      <Modal
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title || 'Task Details'}
        size="lg"
      >
        {selectedTask && (
          <div className="space-y-5">
            <div>
              <p className="text-xs text-gray-400 uppercase font-semibold">Description</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 whitespace-pre-wrap">
                {selectedTask.description || 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 text-sm">
              <div>
                <p className="text-xs text-gray-400">Project</p>
                <p className="font-medium mt-0.5">{selectedTask.project_name || 'None'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Priority</p>
                <div className="mt-0.5"><StatusBadge status={selectedTask.priority} /></div>
              </div>
              <div>
                <p className="text-xs text-gray-400">Due Date</p>
                <p className="font-medium mt-0.5">
                  {selectedTask.due_date ? new Date(selectedTask.due_date).toLocaleDateString() : 'None'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_COLUMNS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleUpdateStatus(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedTask.status === st.id
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {st.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
              <h4 className="font-semibold text-sm flex items-center gap-1.5 mb-3">
                <MessageSquare className="w-4 h-4" /> Discussion / Work Notes
              </h4>
              <div className="space-y-2.5 max-h-48 overflow-y-auto mb-3">
                {selectedTask.comments?.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{c.user_name}</span>
                      <span className="text-gray-400">{new Date(c.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">{c.comment}</p>
                  </div>
                ))}
                {(!selectedTask.comments || selectedTask.comments.length === 0) && (
                  <p className="text-xs text-gray-400 py-2">No comments yet</p>
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Post progress update or comment..."
                  className="input-field text-sm"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="btn-primary flex items-center gap-1 px-4"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
