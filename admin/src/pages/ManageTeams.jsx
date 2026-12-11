import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Edit2, Trash2, UserPlus, UserMinus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import ButtonLoader from '../components/ui/ButtonLoader';
import { teamService, departmentService, userService } from '../services/api';

const initialFormData = {
  name: '',
  description: '',
  department_id: '',
  leader_id: '',
};

const ManageTeams = () => {
  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [teamRes, deptRes, userRes] = await Promise.all([
        teamService.getAll(),
        departmentService.getAll(),
        userService.getAll({ limit: 100 }),
      ]);
      setTeams(teamRes.data?.teams || teamRes.data || []);
      setDepartments(deptRes.data?.departments || deptRes.data || []);
      setUsers(userRes.data?.users || userRes.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    setFormData(initialFormData);
    setIsEditing(false);
    setShowModal(true);
  };

  const handleEdit = (team) => {
    setFormData({
      name: team.name || '',
      description: team.description || '',
      department_id: team.department_id?.id || team.department_id?._id || team.department_id || '',
      leader_id: team.leader_id?.id || team.leader_id?._id || team.leader_id || '',
    });
    setSelectedTeam(team);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDeleteClick = (team) => {
    setSelectedTeam(team);
    setShowConfirm(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await teamService.delete(selectedTeam.id || selectedTeam._id);
      toast.success('Team deleted successfully');
      setShowConfirm(false);
      setSelectedTeam(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete team');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEditing) {
        await teamService.update(selectedTeam.id || selectedTeam._id, formData);
        toast.success('Team updated successfully');
      } else {
        await teamService.create(formData);
        toast.success('Team created successfully');
      }
      setShowModal(false);
      setFormData(initialFormData);
      setSelectedTeam(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save team');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleManageMembers = async (team) => {
    setSelectedTeam(team);
    setSelectedMemberId('');
    setShowMemberModal(true);
    try {
      const updated = await teamService.getById(team.id || team._id);
      setSelectedTeam(updated.data);
    } catch {
      // keep existing team object
    }
  };

  const handleAddMember = async () => {
    if (!selectedMemberId) return;
    const teamId = selectedTeam.id || selectedTeam._id;
    setAddingMember(true);
    try {
      await teamService.addMember(teamId, { user_id: selectedMemberId });
      toast.success('Member added successfully');
      setSelectedMemberId('');
      fetchData();
      // Update the selected team with fresh data
      const updated = await teamService.getById(teamId);
      setSelectedTeam(updated.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    const teamId = selectedTeam.id || selectedTeam._id;
    setRemovingMemberId(memberId);
    try {
      await teamService.removeMember(teamId, memberId);
      toast.success('Member removed successfully');
      fetchData();
      const updated = await teamService.getById(teamId);
      setSelectedTeam(updated.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove member');
    } finally {
      setRemovingMemberId(null);
    }
  };

  const getDeptName = (team) => {
    if (team.department_name) return team.department_name;
    if (team.department_id && typeof team.department_id === 'object') {
      return team.department_id.name;
    }
    const dept = departments.find((d) => (d.id || d._id) === team.department_id);
    return dept?.name || '—';
  };

  const getLeaderName = (team) => {
    if (team.leader_name) return team.leader_name;
    if (team.leader_id && typeof team.leader_id === 'object') {
      return `${team.leader_id.first_name} ${team.leader_id.last_name}`;
    }
    const leader = users.find((u) => (u.id || u._id) === team.leader_id);
    return leader ? `${leader.first_name} ${leader.last_name}` : '—';
  };

  const getTeamMembers = () => {
    if (!selectedTeam) return [];
    const memberIds = selectedTeam.members || [];
    return memberIds.map((m) => {
      if (typeof m === 'object') return m;
      return users.find((u) => (u.id || u._id) === m);
    }).filter(Boolean);
  };

  const getAvailableUsers = () => {
    const memberIds = (selectedTeam?.members || []).map((m) =>
      typeof m === 'object' ? (m.id || m._id) : m
    );
    return users.filter((u) => !memberIds.includes(u.id || u._id));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Teams</h1>
        <LoadingSkeleton count={4} type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Teams</h1>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Team
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search teams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Leader</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Members</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredTeams.length > 0 ? (
                filteredTeams.map((team) => (
                  <tr key={team.id || team._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{team.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{getDeptName(team)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{getLeaderName(team)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        {team.member_count ?? team.members?.length ?? 0} members
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleManageMembers(team)}
                          className="p-1.5 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                          title="Manage Members"
                        >
                          <UserPlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(team)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(team)}
                          className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No teams found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={isEditing ? 'Edit Team' : 'Add Team'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input-field"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
            <select
              name="department_id"
              value={formData.department_id}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id || dept._id} value={dept.id || dept._id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Team Leader</label>
            <select
              name="leader_id"
              value={formData.leader_id}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select Leader</option>
              {users.map((user) => (
                <option key={user.id || user._id} value={user.id || user._id}>
                  {user.first_name} {user.last_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <ButtonLoader
              type="submit"
              loading={saving}
              loadingText={isEditing ? 'Updating...' : 'Creating...'}
              variant="primary"
            >
              {isEditing ? 'Update Team' : 'Create Team'}
            </ButtonLoader>
          </div>
        </form>
      </Modal>

      {/* Member Management Modal */}
      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        title={`Manage Members - ${selectedTeam?.name || ''}`}
      >
        <div className="space-y-4">
          {/* Add Member */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Add Member</label>
            <div className="flex gap-2">
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="input-field flex-1"
              >
                <option value="">Select User</option>
                {getAvailableUsers().map((user) => (
                  <option key={user.id || user._id} value={user.id || user._id}>
                    {user.first_name} {user.last_name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddMember}
                disabled={!selectedMemberId || addingMember}
                className="btn-primary disabled:opacity-60 flex items-center justify-center"
              >
                {addingMember ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Current Members */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Current Members ({getTeamMembers().length})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {getTeamMembers().length > 0 ? (
                getTeamMembers().map((member) => (
                  <div
                    key={member.id || member._id}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-xs">
                        {member.first_name?.[0]}{member.last_name?.[0]}
                      </div>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {member.first_name} {member.last_name}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveMember(member.id || member._id)}
                      disabled={removingMemberId === (member.id || member._id)}
                      className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors disabled:opacity-50"
                      title="Remove"
                    >
                      {removingMemberId === (member.id || member._id) ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <UserMinus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No members yet
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={() => setShowMemberModal(false)} className="btn-secondary">
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Team"
        message={`Are you sure you want to delete "${selectedTeam?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default ManageTeams;
