import React from 'react';
import confetti from 'canvas-confetti';
import { Task, TaskStatus, TaskPriority } from '../types';
import { 
  Calendar, 
  CheckCircle, 
  Circle, 
  Clock, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Tag, 
  AlertTriangle,
  CheckCheck,
  ChevronRight,
  ListTodo
} from 'lucide-react';

interface TaskListViewProps {
  tasks: Task[];
  loading: boolean;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onViewTask: (task: Task) => void;
  onOpenNewTaskModal: () => void;
}

export const TaskListView: React.FC<TaskListViewProps> = ({
  tasks,
  loading,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onViewTask,
  onOpenNewTaskModal
}) => {
  const triggerConfetti = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { x, y },
      colors: ['#10b981', '#6366f1', '#f59e0b', '#3b82f6']
    });
  };

  const getDueStatus = (dueDateStr: string, status: TaskStatus) => {
    if (!dueDateStr) return { label: 'No due date', color: 'text-slate-500 bg-slate-100 border-slate-200', isOverdue: false };
    if (status === 'done') return { label: dueDateStr, color: 'text-slate-500 bg-slate-100 border-slate-200', isOverdue: false };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { 
        label: `Overdue (${dueDateStr})`, 
        color: 'text-rose-700 bg-rose-50 border-rose-200 font-bold', 
        isOverdue: true 
      };
    }
    if (diffDays === 0) {
      return { 
        label: `Due Today (${dueDateStr})`, 
        color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', 
        isOverdue: false 
      };
    }
    if (diffDays === 1) {
      return { 
        label: `Due Tomorrow (${dueDateStr})`, 
        color: 'text-blue-700 bg-blue-50 border-blue-200 font-medium', 
        isOverdue: false 
      };
    }
    return { 
      label: `Due ${dueDateStr}`, 
      color: 'text-slate-600 bg-slate-100 border-slate-200 font-medium', 
      isOverdue: false 
    };
  };

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">Urgent</span>;
      case 'high':
        return <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">High</span>;
      case 'medium':
        return <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">Medium</span>;
      default:
        return <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Low</span>;
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="w-8 h-8 border-3 border-blue-500/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500 font-medium">Loading tasks with real-time fetch()...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center my-6 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
          <ListTodo className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 mb-1">No tasks found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
          No tasks match your current filter criteria or your workspace is currently empty.
        </p>
        <button
          onClick={onOpenNewTaskModal}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors inline-flex items-center space-x-1.5"
        >
          <span>Create New Task</span>
        </button>
      </div>
    );
  }

  const allSelected = tasks.length > 0 && tasks.every(t => selectedIds.includes(t.id));

  return (
    <div className="space-y-3">
      {/* Table-like header on desktop */}
      <div className="hidden sm:flex items-center justify-between px-5 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-100/80 rounded-xl border border-slate-200">
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onSelectAll}
            className="w-4 h-4 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
            title="Select all"
          />
          <span>Task Title & Details</span>
        </div>
        <div className="flex items-center space-x-8">
          <span>Priority</span>
          <span>Status</span>
          <span>Due Date</span>
          <span className="w-16 text-right">Actions</span>
        </div>
      </div>

      {/* Task Rows */}
      {tasks.map((task) => {
        const isSelected = selectedIds.includes(task.id);
        const isDone = task.status === 'done';
        const dueInfo = getDueStatus(task.dueDate, task.status);
        const subtasksCompleted = (task.subtasks || []).filter(s => s.completed).length;
        const totalSubtasks = (task.subtasks || []).length;

        return (
          <div
            key={task.id}
            id={`task-row-${task.id}`}
            className={`group bg-white border rounded-xl p-3.5 sm:p-4 transition-all hover:border-slate-300 hover:shadow-sm ${
              isDone 
                ? 'border-slate-200 opacity-85 bg-slate-50/70' 
                : isSelected
                ? 'border-blue-400 bg-blue-50/40'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-start sm:items-center justify-between gap-3">
              {/* Left Section: Checkbox & Title */}
              <div className="flex items-start space-x-3 flex-1 min-w-0">
                {/* Multi-select box */}
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggleSelect(task.id)}
                  className="w-4 h-4 mt-1 sm:mt-0 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
                />

                {/* Status Toggle Quick Button */}
                <button
                  id={`task-toggle-status-${task.id}`}
                  onClick={(e) => {
                    if (!isDone) triggerConfetti(e);
                    const nextStatus: TaskStatus = isDone ? 'pending' : 'done';
                    onStatusChange(task.id, nextStatus);
                  }}
                  title={isDone ? 'Mark as Pending' : 'Mark as Done'}
                  className="mt-0.5 sm:mt-0 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {isDone ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  ) : task.status === 'in-progress' ? (
                    <Clock className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Circle className="w-5 h-5 hover:text-slate-600" />
                  )}
                </button>

                {/* Title & Description & Tags */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <h4 
                      onClick={() => onViewTask(task)}
                      className={`text-sm font-semibold cursor-pointer hover:text-blue-600 transition-colors ${
                        isDone ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </h4>

                    {/* Mobile Badges */}
                    <span className="sm:hidden">{getPriorityBadge(task.priority)}</span>
                  </div>

                  {task.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1 sm:line-clamp-2">
                      {task.description}
                    </p>
                  )}

                  {/* Tags and Subtasks info */}
                  <div className="flex items-center space-x-2 mt-2 flex-wrap gap-y-1">
                    {task.tags && task.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 flex items-center space-x-1"
                      >
                        <Tag className="w-2.5 h-2.5 text-slate-400" />
                        <span>{tag}</span>
                      </span>
                    ))}

                    {totalSubtasks > 0 && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                        {subtasksCompleted}/{totalSubtasks} subtasks
                      </span>
                    )}

                    {/* Mobile Due Date */}
                    <div className="sm:hidden">
                      <span className={`text-[10px] px-2 py-0.5 rounded border inline-flex items-center space-x-1 ${dueInfo.color}`}>
                        <Calendar className="w-2.5 h-2.5" />
                        <span>{dueInfo.label}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Section: Priority, Status selector, Due date, Actions */}
              <div className="hidden sm:flex items-center space-x-4 shrink-0">
                {/* Priority */}
                <div>
                  {getPriorityBadge(task.priority)}
                </div>

                {/* Status Dropdown */}
                <div>
                  <select
                    id={`task-status-select-${task.id}`}
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                      task.status === 'done'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : task.status === 'in-progress'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                {/* Due Date Badge */}
                <div className="min-w-[130px] text-right">
                  <span className={`text-xs px-2.5 py-1 rounded-md border inline-flex items-center space-x-1 ${dueInfo.color}`}>
                    {dueInfo.isOverdue ? <AlertTriangle className="w-3 h-3 text-rose-600" /> : <Calendar className="w-3 h-3" />}
                    <span>{dueInfo.label}</span>
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-1 pl-2 border-l border-slate-200">
                  <button
                    id={`task-edit-btn-${task.id}`}
                    onClick={() => onEditTask(task)}
                    title="Edit Task"
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    id={`task-delete-btn-${task.id}`}
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete Task"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile Actions Button */}
              <div className="sm:hidden flex items-center space-x-1">
                <button
                  onClick={() => onEditTask(task)}
                  className="p-1.5 text-slate-500 hover:text-blue-600"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
