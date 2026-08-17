import React from 'react';
import { Task, TaskStatus, TaskPriority } from '../types';
import { 
  Plus, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle, 
  Edit3, 
  Trash2, 
  ArrowRight, 
  Tag, 
  AlertTriangle 
} from 'lucide-react';

interface TaskKanbanViewProps {
  tasks: Task[];
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onViewTask: (task: Task) => void;
  onOpenNewTaskModal: (defaultStatus?: TaskStatus) => void;
}

export const TaskKanbanView: React.FC<TaskKanbanViewProps> = ({
  tasks,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onViewTask,
  onOpenNewTaskModal
}) => {
  const columns: Array<{
    id: TaskStatus;
    title: string;
    description: string;
    icon: React.ReactNode;
    colorClasses: string;
    borderClasses: string;
  }> = [
    {
      id: 'pending',
      title: 'Pending',
      description: 'Backlog and scheduled items',
      icon: <Circle className="w-4 h-4 text-slate-400" />,
      colorClasses: 'bg-white text-slate-800',
      borderClasses: 'border-slate-200'
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      description: 'Actively in development',
      icon: <Clock className="w-4 h-4 text-blue-600" />,
      colorClasses: 'bg-white text-blue-900',
      borderClasses: 'border-blue-200'
    },
    {
      id: 'done',
      title: 'Completed',
      description: 'Finished & verified tasks',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
      colorClasses: 'bg-white text-emerald-900',
      borderClasses: 'border-emerald-200'
    }
  ];

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">Urgent</span>;
      case 'high':
        return <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">High</span>;
      case 'medium':
        return <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">Medium</span>;
      default:
        return <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Low</span>;
    }
  };

  const isOverdue = (dueDateStr: string, status: TaskStatus) => {
    if (status === 'done' || !dueDateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
      {columns.map(col => {
        const columnTasks = tasks.filter(t => t.status === col.id);

        return (
          <div 
            key={col.id}
            id={`kanban-col-${col.id}`}
            className={`bg-slate-100/70 border ${col.borderClasses} rounded-2xl p-4 flex flex-col min-h-[480px] shadow-sm`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
              <div className="flex items-center space-x-2">
                {col.icon}
                <h3 className="text-sm font-bold text-slate-800">{col.title}</h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white text-slate-700 border border-slate-200 shadow-2xs">
                  {columnTasks.length}
                </span>
              </div>

              <button
                onClick={() => onOpenNewTaskModal(col.id)}
                title={`Add task to ${col.title}`}
                className="p-1 text-slate-400 hover:text-blue-600 hover:bg-white rounded transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task Cards in Column */}
            <div className="space-y-3 flex-1 overflow-y-auto">
              {columnTasks.length === 0 ? (
                <div className="h-32 border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 text-xs p-4 text-center bg-white/50">
                  <span>No {col.title.toLowerCase()} tasks</span>
                  <button
                    onClick={() => onOpenNewTaskModal(col.id)}
                    className="mt-2 text-blue-600 hover:underline text-[11px] font-semibold"
                  >
                    + Add one now
                  </button>
                </div>
              ) : (
                columnTasks.map(task => {
                  const overdue = isOverdue(task.dueDate, task.status);

                  return (
                    <div
                      key={task.id}
                      id={`kanban-card-${task.id}`}
                      className="bg-white border border-slate-200 rounded-xl p-3.5 hover:border-slate-300 hover:shadow transition-all shadow-sm group"
                    >
                      {/* Priority and Actions */}
                      <div className="flex items-center justify-between mb-2">
                        {getPriorityBadge(task.priority)}
                        <div className="flex items-center space-x-1 opacity-70 group-hover:opacity-100">
                          <button
                            onClick={() => onEditTask(task)}
                            title="Edit"
                            className="p-1 text-slate-400 hover:text-blue-600 rounded hover:bg-slate-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTask(task.id)}
                            title="Delete"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Title */}
                      <h4 
                        onClick={() => onViewTask(task)}
                        className={`text-xs font-bold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors mb-1.5 ${
                          task.status === 'done' ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {task.title}
                      </h4>

                      {/* Description */}
                      {task.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 mb-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      {/* Tags */}
                      {task.tags && task.tags.length > 0 && (
                        <div className="flex items-center flex-wrap gap-1 mb-2">
                          {task.tags.map((tag, idx) => (
                            <span key={idx} className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer: Due date & status move buttons */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        <div className={`flex items-center space-x-1 ${
                          overdue ? 'text-rose-600 font-bold' : 'text-slate-500'
                        }`}>
                          {overdue ? <AlertTriangle className="w-3 h-3 text-rose-600" /> : <Calendar className="w-3 h-3 text-slate-400" />}
                          <span>{task.dueDate || 'No date'}</span>
                        </div>

                        {/* Quick Move Trigger */}
                        <div className="flex items-center space-x-1">
                          {col.id !== 'pending' && (
                            <button
                              onClick={() => onStatusChange(task.id, 'pending')}
                              title="Move to Pending"
                              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-[9px] border border-slate-200"
                            >
                              ← Back
                            </button>
                          )}
                          {col.id === 'pending' && (
                            <button
                              onClick={() => onStatusChange(task.id, 'in-progress')}
                              title="Start Work"
                              className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded font-semibold text-[9px] border border-blue-200 flex items-center space-x-0.5"
                            >
                              <span>Start</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          )}
                          {col.id === 'in-progress' && (
                            <button
                              onClick={() => onStatusChange(task.id, 'done')}
                              title="Mark Done"
                              className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded font-semibold text-[9px] border border-emerald-200 flex items-center space-x-0.5"
                            >
                              <span>Done</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
