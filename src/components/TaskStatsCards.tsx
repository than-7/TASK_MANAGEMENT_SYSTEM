import React from 'react';
import { TaskStats } from '../types';
import { CheckCircle2, Clock, ListChecks, AlertCircle } from 'lucide-react';

interface TaskStatsCardsProps {
  stats: TaskStats | null;
  onFilterByStatus?: (status: string) => void;
}

export const TaskStatsCards: React.FC<TaskStatsCardsProps> = ({ stats, onFilterByStatus }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      {/* Total Tasks */}
      <div 
        id="stat-card-total"
        onClick={() => onFilterByStatus?.('all')}
        className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-slate-300 hover:shadow transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tasks</span>
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <ListChecks className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2 mb-2">
          <span className="text-2xl font-bold text-slate-900">{stats.total}</span>
          <span className="text-xs text-slate-500 font-medium">total assigned</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="bg-blue-600 h-full rounded-full w-full" />
        </div>
      </div>

      {/* In Progress */}
      <div 
        id="stat-card-inprogress"
        onClick={() => onFilterByStatus?.('in-progress')}
        className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-blue-300 hover:shadow transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Progress</span>
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2 mb-2">
          <span className="text-2xl font-bold text-blue-600">{stats.inProgress}</span>
          <span className="text-xs text-blue-600 font-medium">Active work</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-blue-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${stats.total > 0 ? (stats.inProgress / stats.total) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Completed */}
      <div 
        id="stat-card-done"
        onClick={() => onFilterByStatus?.('done')}
        className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-emerald-300 hover:shadow transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2 mb-2">
          <span className="text-2xl font-bold text-emerald-600">{stats.done}</span>
          <span className="text-xs text-emerald-600 font-medium">({stats.completionRate}% complete)</span>
        </div>
        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, stats.completionRate)}%` }}
          />
        </div>
      </div>

      {/* Overdue / Due Today */}
      <div 
        id="stat-card-overdue"
        onClick={() => onFilterByStatus?.('pending')}
        className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-amber-300 hover:shadow transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Needs Attention</span>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${
            stats.overdue > 0
              ? 'bg-rose-50 border border-rose-100 text-rose-600'
              : 'bg-amber-50 border border-amber-100 text-amber-600'
          }`}>
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2 mb-1">
          <span className={`text-2xl font-bold ${stats.overdue > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {stats.overdue}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {stats.overdue === 1 ? 'overdue task' : 'overdue'}
          </span>
        </div>
        <div className="text-[11px] text-amber-600 font-medium">
          {stats.dueToday > 0 ? `+ ${stats.dueToday} due today` : 'On schedule'}
        </div>
      </div>
    </div>
  );
};
