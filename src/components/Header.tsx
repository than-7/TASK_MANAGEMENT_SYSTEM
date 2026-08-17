import React from 'react';
import { User } from '../types';
import { 
  CheckSquare, 
  Plus, 
  ShieldCheck, 
  LogOut, 
  Code2, 
  Layers, 
  Kanban, 
  ListTodo
} from 'lucide-react';

interface HeaderProps {
  user: User | null;
  activeTab: 'tasks' | 'admin';
  viewMode: 'list' | 'kanban';
  onViewModeChange: (mode: 'list' | 'kanban') => void;
  onTabChange: (tab: 'tasks' | 'admin') => void;
  onOpenNewTaskModal: () => void;
  onOpenArchitectureModal: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  activeTab,
  viewMode,
  onViewModeChange,
  onTabChange,
  onOpenNewTaskModal,
  onOpenArchitectureModal,
  onLogout
}) => {
  return (
    <header id="app-main-header" className="bg-[#1E293B] border-b border-slate-700 text-white sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/30">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-white tracking-tight">TaskFlow</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-700 text-slate-300 border border-slate-600 uppercase tracking-wider">
                  Full-Stack
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Task Management System</p>
            </div>
          </div>

          {/* Center Navigation tabs for logged-in user */}
          {user && (
            <div className="hidden md:flex items-center space-x-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700/80">
              <button
                id="header-nav-tasks-btn"
                onClick={() => onTabChange('tasks')}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'tasks'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>My Workspace</span>
              </button>

              {user.role === 'admin' && (
                <button
                  id="header-nav-admin-btn"
                  onClick={() => onTabChange('admin')}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'admin'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Admin Portal</span>
                </button>
              )}

              {activeTab === 'tasks' && (
                <div className="flex items-center border-l border-slate-700 ml-2 pl-2 space-x-1">
                  <button
                    id="view-mode-list-btn"
                    onClick={() => onViewModeChange('list')}
                    title="List View"
                    className={`p-1.5 rounded-md text-xs transition-colors ${
                      viewMode === 'list' ? 'bg-slate-700 text-blue-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ListTodo className="w-4 h-4" />
                  </button>
                  <button
                    id="view-mode-kanban-btn"
                    onClick={() => onViewModeChange('kanban')}
                    title="Kanban Board"
                    className={`p-1.5 rounded-md text-xs transition-colors ${
                      viewMode === 'kanban' ? 'bg-slate-700 text-blue-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Kanban className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Right Action buttons */}
          <div className="flex items-center space-x-3">
            {/* Python + Flask + MySQL Architecture Code Viewer */}
            <button
              id="header-architecture-btn"
              onClick={onOpenArchitectureModal}
              title="View Python + Flask + MySQL Architecture Blueprint"
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-300 bg-emerald-950/60 border border-emerald-700/80 hover:bg-emerald-900/60 transition-colors shadow-sm"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Flask Blueprint</span>
            </button>

            {user ? (
              <>
                <button
                  id="header-new-task-btn"
                  onClick={onOpenNewTaskModal}
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Task</span>
                </button>

                {/* User Dropdown / Profile Badge */}
                <div className="flex items-center pl-2 border-l border-slate-700 space-x-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-white text-xs font-bold shadow-inner">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="text-xs font-medium text-slate-200 truncate max-w-[120px]">{user.name}</div>
                      <div className="text-[10px] text-slate-400 flex items-center space-x-1">
                        <span className={user.role === 'admin' ? 'text-amber-400 font-semibold' : 'text-slate-400'}>
                          {user.role === 'admin' ? 'Admin' : 'Member'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    id="header-logout-btn"
                    onClick={onLogout}
                    title="Sign Out"
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Mobile Navigation sub-bar */}
        {user && (
          <div className="flex md:hidden items-center justify-between py-2 border-t border-slate-700/80 text-xs">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onTabChange('tasks')}
                className={`px-2.5 py-1 rounded-md font-semibold ${activeTab === 'tasks' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
              >
                Tasks
              </button>
              {user.role === 'admin' && (
                <button
                  onClick={() => onTabChange('admin')}
                  className={`px-2.5 py-1 rounded-md font-semibold ${activeTab === 'admin' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
                >
                  Admin
                </button>
              )}
            </div>

            {activeTab === 'tasks' && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => onViewModeChange('list')}
                  className={`px-2 py-1 rounded ${viewMode === 'list' ? 'bg-slate-700 text-blue-400' : 'text-slate-400'}`}
                >
                  List
                </button>
                <button
                  onClick={() => onViewModeChange('kanban')}
                  className={`px-2 py-1 rounded ${viewMode === 'kanban' ? 'bg-slate-700 text-blue-400' : 'text-slate-400'}`}
                >
                  Kanban
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
