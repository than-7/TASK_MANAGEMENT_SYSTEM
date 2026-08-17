import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { UserWithStats, AdminStats, Task, TaskStatus, TaskPriority } from '../types';
import { 
  ShieldCheck, 
  Users, 
  Layers, 
  Trash2, 
  RotateCcw, 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  UserCheck,
  Calendar
} from 'lucide-react';

interface AdminPortalProps {
  onRefreshTasks: () => void;
  onEditTask: (task: Task) => void;
  onViewTask: (task: Task) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  onRefreshTasks,
  onEditTask,
  onViewTask
}) => {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [activeAdminTab, setActiveAdminTab] = useState<'users' | 'tasks'>('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedUserFilter, setSelectedUserFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, statsRes, tasksRes] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminStats(),
        api.getAdminTasks({ 
          userId: selectedUserFilter === 'all' ? undefined : selectedUserFilter,
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: search || undefined
        })
      ]);
      setUsers(usersRes.users);
      setStats(statsRes.stats);
      setTasks(tasksRes.tasks);
    } catch (err: any) {
      setError(err.message || 'Failed to load administrative data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [selectedUserFilter, statusFilter, search]);

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to delete user "${userName}" and all of their tasks?`)) {
      return;
    }
    try {
      await api.deleteUser(userId);
      fetchAdminData();
      onRefreshTasks();
    } catch (err: any) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const handleResetDatabase = async () => {
    if (!confirm('Reset entire system database to the default seed dataset? This will restore initial users and tasks.')) {
      return;
    }
    try {
      await api.resetDatabase();
      fetchAdminData();
      onRefreshTasks();
    } catch (err: any) {
      alert(err.message || 'Failed to reset database');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(taskId);
      fetchAdminData();
      onRefreshTasks();
    } catch (err: any) {
      alert(err.message || 'Failed to delete task');
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Portal Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900">Administrator Console</h2>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold uppercase">
                System Superuser
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Cross-user task tracking, user directory governance, and system-wide analytics.
            </p>
          </div>
        </div>

        {/* Database Reset Action */}
        <button
          onClick={handleResetDatabase}
          className="inline-flex items-center space-x-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
          <span>Reset Demo Database</span>
        </button>
      </div>

      {/* Global Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-semibold">
              <span>Total Users</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalUsers}</div>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-semibold">
              <span>Global Tasks</span>
              <Layers className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalTasks}</div>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-semibold">
              <span>Completion Rate</span>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{stats.completionRate}%</div>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-semibold">
              <span>Overdue Tasks</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-bold text-rose-600">{stats.overdueTasks}</div>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveAdminTab('users')}
          className={`pb-3 text-xs font-bold flex items-center space-x-2 border-b-2 transition-all ${
            activeAdminTab === 'users'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Users ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('tasks')}
          className={`pb-3 text-xs font-bold flex items-center space-x-2 border-b-2 transition-all ${
            activeAdminTab === 'tasks'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>All Tasks Oversight ({tasks.length})</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* View: Users Table */}
      {activeAdminTab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Date Joined</th>
                  <th className="px-4 py-3">Total Tasks</th>
                  <th className="px-4 py-3">Completed</th>
                  <th className="px-4 py-3">Pending / Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{user.name}</div>
                      <div className="text-slate-500 text-[11px]">{user.email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        user.role === 'admin' 
                          ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 font-medium">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">
                      {user.taskCount}
                    </td>
                    <td className="px-4 py-3.5 text-emerald-600 font-bold">
                      {user.completedCount}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 font-medium">
                      <span className="text-amber-600">{user.pendingCount} pending</span>, <span className="text-blue-600">{user.inProgressCount} active</span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        disabled={user.role === 'admin'}
                        title={user.role === 'admin' ? 'Cannot delete admin account' : 'Delete user and tasks'}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View: All Tasks Table */}
      {activeAdminTab === 'tasks' && (
        <div className="space-y-4">
          {/* Filters for Admin Tasks */}
          <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-wrap items-center gap-3 shadow-xs">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search across all user tasks..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 font-semibold">User:</span>
              <select
                value={selectedUserFilter}
                onChange={(e) => setSelectedUserFilter(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-xs text-slate-800 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:bg-white focus:border-blue-500"
              >
                <option value="all">All Users</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 font-semibold">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-xs text-slate-800 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:bg-white focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Completed</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Task</th>
                    <th className="px-4 py-3">Assigned User</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5">
                        <div 
                          onClick={() => onViewTask(task)}
                          className="font-bold text-slate-900 cursor-pointer hover:text-blue-600"
                        >
                          {task.title}
                        </div>
                        {task.description && (
                          <div className="text-slate-500 text-[11px] line-clamp-1">{task.description}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-slate-800">{task.userName || 'Unknown'}</span>
                        <div className="text-[10px] text-slate-500">{task.userEmail}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          task.status === 'done'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : task.status === 'in-progress'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 uppercase font-bold text-[10px] text-slate-700">
                        {task.priority}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 font-medium">
                        {task.dueDate || '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
