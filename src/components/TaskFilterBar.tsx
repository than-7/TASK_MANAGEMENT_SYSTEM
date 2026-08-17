import React from 'react';
import { TaskFilterOptions, TaskStatus, TaskPriority } from '../types';
import { 
  Search, 
  X, 
  SlidersHorizontal, 
  ArrowUpDown, 
  CheckCheck, 
  Trash2,
  Filter
} from 'lucide-react';

interface TaskFilterBarProps {
  filters: TaskFilterOptions;
  onFilterChange: (updates: Partial<TaskFilterOptions>) => void;
  counts: { all: number; pending: number; inProgress: number; done: number };
  selectedCount: number;
  onBulkMarkDone: () => void;
  onBulkDelete: () => void;
  onClearSelection: () => void;
}

export const TaskFilterBar: React.FC<TaskFilterBarProps> = ({
  filters,
  onFilterChange,
  counts,
  selectedCount,
  onBulkMarkDone,
  onBulkDelete,
  onClearSelection
}) => {
  const statusTabs: Array<{ id: 'all' | TaskStatus; label: string; count: number }> = [
    { id: 'all', label: 'All Tasks', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'in-progress', label: 'In Progress', count: counts.inProgress },
    { id: 'done', label: 'Completed', count: counts.done },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 mb-5 shadow-sm">
      {/* Top row: Status Tabs and Bulk Actions if selected */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        {/* Status Tab buttons */}
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {statusTabs.map((tab) => {
            const isActive = filters.status === tab.id;
            return (
              <button
                key={tab.id}
                id={`filter-status-${tab.id}-btn`}
                onClick={() => onFilterChange({ status: tab.id })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bulk Action Toolbar if items selected */}
        {selectedCount > 0 ? (
          <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">
            <span className="text-xs font-semibold text-blue-900">
              {selectedCount} selected
            </span>
            <button
              id="bulk-mark-done-btn"
              onClick={onBulkMarkDone}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded flex items-center space-x-1 transition-colors shadow-sm"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark Done</span>
            </button>
            <button
              id="bulk-delete-btn"
              onClick={onBulkDelete}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded flex items-center space-x-1 transition-colors shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
            <button
              onClick={onClearSelection}
              className="p-1 text-slate-400 hover:text-slate-600 rounded"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Bottom row: Search input, Priority Filter, Sort order */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3">
        {/* Search input */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="task-search-input"
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="Search by title, description, or tag..."
            className="w-full bg-slate-100 border border-transparent rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Priority Filter */}
        <div className="sm:col-span-3 flex items-center space-x-1.5 bg-slate-100 border border-transparent rounded-lg px-2.5 py-1 focus-within:bg-white focus-within:border-blue-500">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[11px] text-slate-500 font-semibold shrink-0">Priority:</span>
          <select
            id="task-priority-filter"
            value={filters.priority}
            onChange={(e) => onFilterChange({ priority: e.target.value as any })}
            className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none w-full cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Sort By Selector */}
        <div className="sm:col-span-3 flex items-center space-x-1.5 bg-slate-100 border border-transparent rounded-lg px-2.5 py-1 focus-within:bg-white focus-within:border-blue-500">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[11px] text-slate-500 font-semibold shrink-0">Sort:</span>
          <select
            id="task-sort-select"
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
            className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none w-full cursor-pointer"
          >
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
            <option value="createdAt">Date Created</option>
          </select>

          <button
            onClick={() => onFilterChange({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })}
            title={filters.sortOrder === 'asc' ? 'Ascending (Click for Descending)' : 'Descending (Click for Ascending)'}
            className="text-[10px] text-blue-600 font-bold px-1.5 py-0.5 rounded hover:bg-slate-200 transition-colors uppercase"
          >
            {filters.sortOrder}
          </button>
        </div>
      </div>
    </div>
  );
};
