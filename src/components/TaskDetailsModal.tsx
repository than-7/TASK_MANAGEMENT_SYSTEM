import React from 'react';
import { Task, TaskStatus } from '../types';
import { 
  X, 
  Calendar, 
  Clock, 
  CheckCircle, 
  Circle, 
  Tag, 
  ListOrdered, 
  User, 
  Edit3, 
  Trash2,
  AlertCircle
} from 'lucide-react';

interface TaskDetailsModalProps {
  task: Task | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export const TaskDetailsModal: React.FC<TaskDetailsModalProps> = ({
  task,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleSubtask
}) => {
  if (!task) return null;

  const isDone = task.status === 'done';
  const completedSubtasks = (task.subtasks || []).filter(s => s.completed).length;
  const totalSubtasks = (task.subtasks || []).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center space-x-2">
            <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
              task.status === 'done'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : task.status === 'in-progress'
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}>
              {task.status}
            </span>
            <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              Priority: {task.priority}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => { onClose(); onEdit(task); }}
              className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100"
              title="Edit Task"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => { onClose(); onDelete(task.id); }}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div>
            <h2 className={`text-lg font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
              {task.title}
            </h2>
            {task.description && (
              <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                {task.description}
              </p>
            )}
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center space-x-2 text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Due: <strong className="text-slate-800">{task.dueDate || 'None'}</strong></span>
            </div>
            <div className="flex items-center space-x-2 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Created: <span className="text-slate-800">{new Date(task.createdAt).toLocaleDateString()}</span></span>
            </div>
            {task.userName && (
              <div className="flex items-center space-x-2 text-slate-500 font-medium col-span-2">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>Assigned: <span className="text-slate-800 font-semibold">{task.userName} ({task.userEmail})</span></span>
              </div>
            )}
          </div>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 mb-1.5 flex items-center space-x-1">
                <Tag className="w-3 h-3 text-slate-400" />
                <span>Tags</span>
              </h4>
              <div className="flex items-center flex-wrap gap-1.5">
                {task.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Subtasks */}
          {totalSubtasks > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <ListOrdered className="w-3.5 h-3.5 text-blue-600" />
                  <span>Subtasks ({completedSubtasks}/{totalSubtasks})</span>
                </h4>
                <span className="text-[10px] text-slate-500 font-semibold">
                  {Math.round((completedSubtasks / totalSubtasks) * 100)}% done
                </span>
              </div>

              <div className="space-y-1.5">
                {task.subtasks?.map(sub => (
                  <div
                    key={sub.id}
                    onClick={() => onToggleSubtask(task.id, sub.id)}
                    className="flex items-center space-x-2 p-2 rounded bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer text-xs transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => {}}
                      className="w-3.5 h-3.5 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className={sub.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                      {sub.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Status Workflow Action Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">Quick Status Action:</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onStatusChange(task.id, 'pending')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  task.status === 'pending'
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => onStatusChange(task.id, 'in-progress')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  task.status === 'in-progress'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => onStatusChange(task.id, 'done')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  task.status === 'done'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
