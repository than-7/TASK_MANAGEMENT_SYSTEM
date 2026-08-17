import React, { useState, useEffect, useCallback } from 'react';
import { api, authStorage } from './api';
import { User, Task, TaskFilterOptions, TaskStats, TaskStatus } from './types';
import { Header } from './components/Header';
import { AuthView } from './components/AuthView';
import { TaskStatsCards } from './components/TaskStatsCards';
import { TaskFilterBar } from './components/TaskFilterBar';
import { TaskListView } from './components/TaskListView';
import { TaskKanbanView } from './components/TaskKanbanView';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskDetailsModal } from './components/TaskDetailsModal';
import { AdminPortal } from './components/AdminPortal';
import { ArchitectureModal } from './components/ArchitectureModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(authStorage.getUser());
  const [authChecking, setAuthChecking] = useState(true);

  // App navigation state
  const [activeTab, setActiveTab] = useState<'tasks' | 'admin'>('tasks');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  // Tasks state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  // Filters state
  const [filters, setFilters] = useState<TaskFilterOptions>({
    status: 'all',
    priority: 'all',
    search: '',
    sortBy: 'dueDate',
    sortOrder: 'asc'
  });

  // Modals state
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>('pending');
  const [detailedTask, setDetailedTask] = useState<Task | null>(null);
  const [isArchitectureModalOpen, setIsArchitectureModalOpen] = useState(false);

  // Toast banner state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Verify session on startup
  useEffect(() => {
    const checkAuth = async () => {
      const token = authStorage.getToken();
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const res = await api.getMe();
        setCurrentUser(res.user);
      } catch {
        authStorage.removeToken();
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    checkAuth();
  }, []);

  // Fetch tasks and summary stats with asynchronous fetch()
  const fetchTasksAndStats = useCallback(async () => {
    if (!currentUser) return;
    setTasksLoading(true);
    try {
      const [tasksRes, statsRes] = await Promise.all([
        api.getTasks(filters),
        api.getTaskStats()
      ]);
      setTasks(tasksRes.tasks);
      setStats(statsRes);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch tasks');
    } finally {
      setTasksLoading(false);
    }
  }, [currentUser, filters]);

  useEffect(() => {
    if (currentUser && activeTab === 'tasks') {
      fetchTasksAndStats();
    }
  }, [currentUser, activeTab, fetchTasksAndStats]);

  // Auth actions
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    showToast(`Welcome, ${user.name}!`);
  };

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
    setActiveTab('tasks');
    showToast('Signed out successfully.');
  };

  // Task Status Toggle (Real-time dynamic update)
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    if (detailedTask && detailedTask.id === taskId) {
      setDetailedTask({ ...detailedTask, status: newStatus });
    }

    try {
      await api.updateTaskStatus(taskId, newStatus);
      // Refresh stats in background
      const newStats = await api.getTaskStats();
      setStats(newStats);
    } catch (err: any) {
      showToast(err.message || 'Failed to update status');
      fetchTasksAndStats();
    }
  };

  // Subtask toggle inside task
  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = (task.subtasks || []).map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );

    // Optimistic update
    const updatedTask = { ...task, subtasks: updatedSubtasks };
    setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
    if (detailedTask?.id === taskId) {
      setDetailedTask(updatedTask);
    }

    try {
      await api.updateTask(taskId, { subtasks: updatedSubtasks });
    } catch (err: any) {
      showToast(err.message || 'Failed to update subtask');
    }
  };

  // Task Form Submit (Create or Update)
  const handleTaskFormSubmit = async (taskData: any) => {
    if (editingTask) {
      const res = await api.updateTask(editingTask.id, taskData);
      showToast('Task updated successfully.');
      setEditingTask(null);
    } else {
      const res = await api.createTask(taskData);
      showToast('Task created successfully.');
    }
    fetchTasksAndStats();
  };

  // Delete task
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    // Optimistic remove
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTaskIds(prev => prev.filter(id => id !== taskId));

    try {
      await api.deleteTask(taskId);
      showToast('Task deleted.');
      const newStats = await api.getTaskStats();
      setStats(newStats);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete task');
      fetchTasksAndStats();
    }
  };

  // Bulk Actions
  const handleBulkMarkDone = async () => {
    if (selectedTaskIds.length === 0) return;
    try {
      await api.bulkUpdateStatus(selectedTaskIds, 'done');
      showToast(`Marked ${selectedTaskIds.length} tasks as completed.`);
      setSelectedTaskIds([]);
      fetchTasksAndStats();
    } catch (err: any) {
      showToast(err.message || 'Bulk update failed');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTaskIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedTaskIds.length} tasks?`)) return;

    try {
      await api.bulkDelete(selectedTaskIds);
      showToast(`Deleted ${selectedTaskIds.length} tasks.`);
      setSelectedTaskIds([]);
      fetchTasksAndStats();
    } catch (err: any) {
      showToast(err.message || 'Bulk delete failed');
    }
  };

  const handleToggleSelectTask = (id: string) => {
    setSelectedTaskIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllTasks = () => {
    if (tasks.length === 0) return;
    if (tasks.every(t => selectedTaskIds.includes(t.id))) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(tasks.map(t => t.id));
    }
  };

  const handleOpenNewTaskModal = (defaultStatus: TaskStatus = 'pending') => {
    setEditingTask(null);
    setDefaultTaskStatus(defaultStatus);
    setIsTaskFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskFormOpen(true);
  };

  const handleViewTask = (task: Task) => {
    setDetailedTask(task);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-xs">Initializing Task Management Workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div 
          id="app-toast-notification"
          className="fixed bottom-5 right-5 z-50 bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center space-x-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Navigation Header */}
      <Header
        user={currentUser}
        activeTab={activeTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onTabChange={setActiveTab}
        onOpenNewTaskModal={() => handleOpenNewTaskModal('pending')}
        onOpenArchitectureModal={() => setIsArchitectureModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!currentUser ? (
          <AuthView
            onAuthSuccess={handleAuthSuccess}
            onOpenArchitectureModal={() => setIsArchitectureModalOpen(true)}
          />
        ) : activeTab === 'admin' && currentUser.role === 'admin' ? (
          <AdminPortal
            onRefreshTasks={fetchTasksAndStats}
            onEditTask={handleEditTask}
            onViewTask={handleViewTask}
          />
        ) : (
          <div>
            {/* Task Stats Overview */}
            <TaskStatsCards
              stats={stats}
              onFilterByStatus={(status) => setFilters(f => ({ ...f, status: status as any }))}
            />

            {/* Filter & Search Bar */}
            <TaskFilterBar
              filters={filters}
              onFilterChange={(updates) => setFilters(f => ({ ...f, ...updates }))}
              counts={{
                all: stats?.total || 0,
                pending: stats?.pending || 0,
                inProgress: stats?.inProgress || 0,
                done: stats?.done || 0
              }}
              selectedCount={selectedTaskIds.length}
              onBulkMarkDone={handleBulkMarkDone}
              onBulkDelete={handleBulkDelete}
              onClearSelection={() => setSelectedTaskIds([])}
            />

            {/* Main Task View: List or Kanban */}
            {viewMode === 'list' ? (
              <TaskListView
                tasks={tasks}
                loading={tasksLoading}
                selectedIds={selectedTaskIds}
                onToggleSelect={handleToggleSelectTask}
                onSelectAll={handleSelectAllTasks}
                onStatusChange={handleStatusChange}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onViewTask={handleViewTask}
                onOpenNewTaskModal={() => handleOpenNewTaskModal('pending')}
              />
            ) : (
              <TaskKanbanView
                tasks={tasks}
                onStatusChange={handleStatusChange}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onViewTask={handleViewTask}
                onOpenNewTaskModal={handleOpenNewTaskModal}
              />
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <TaskFormModal
        isOpen={isTaskFormOpen}
        onClose={() => setIsTaskFormOpen(false)}
        onSubmit={handleTaskFormSubmit}
        initialTask={editingTask}
        defaultStatus={defaultTaskStatus}
      />

      <TaskDetailsModal
        task={detailedTask}
        onClose={() => setDetailedTask(null)}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
        onStatusChange={handleStatusChange}
        onToggleSubtask={handleToggleSubtask}
      />

      <ArchitectureModal
        isOpen={isArchitectureModalOpen}
        onClose={() => setIsArchitectureModalOpen(false)}
      />
    </div>
  );
}
