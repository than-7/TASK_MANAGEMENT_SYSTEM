import React, { useState } from 'react';
import { api } from '../api';
import { User } from '../types';
import { 
  CheckSquare, 
  LogIn, 
  UserPlus, 
  KeyRound, 
  Mail, 
  User as UserIcon, 
  Shield, 
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';

interface AuthViewProps {
  onAuthSuccess: (user: User) => void;
  onOpenArchitectureModal: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess, onOpenArchitectureModal }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await api.login(email, password);
        onAuthSuccess(res.user);
      } else {
        const res = await api.register(name, email, password, role);
        onAuthSuccess(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPass: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(demoEmail, demoPass);
      onAuthSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-slate-100">
      <div className="w-full max-w-4xl grid md:grid-cols-12 gap-6 items-stretch">
        {/* Left Side: System Info & Demo Quick Logins */}
        <div className="md:col-span-5 bg-white border border-slate-200 p-6 sm:p-7 rounded-2xl flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Task Management</h2>
                <p className="text-xs text-blue-600 font-semibold">Full-Stack Application</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Complete task lifecycle management system with user authentication, real-time AJAX state updates, due-date tracking, priority matrix, and admin oversight.
            </p>

            <div className="space-y-2.5 mb-6">
              <div className="flex items-start space-x-2 text-xs text-slate-700 font-medium">
                <div className="w-4 h-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                  ✓
                </div>
                <span>CRUD tasks with real-time fetch updates (no full reloads)</span>
              </div>
              <div className="flex items-start space-x-2 text-xs text-slate-700 font-medium">
                <div className="w-4 h-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                  ✓
                </div>
                <span>Pending, in-progress, and done workflow states</span>
              </div>
              <div className="flex items-start space-x-2 text-xs text-slate-700 font-medium">
                <div className="w-4 h-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                  ✓
                </div>
                <span>Admin portal to oversee all users and global tasks</span>
              </div>
            </div>
          </div>

          {/* 1-Click Quick Demo Accounts */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quick Demo Logins</span>
              <span className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                1-Click
              </span>
            </div>

            <div className="space-y-2">
              <button
                id="demo-login-admin-btn"
                type="button"
                onClick={() => handleQuickDemoLogin('admin@tasks.io', 'admin123')}
                disabled={loading}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition-all text-xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-slate-800 group-hover:text-blue-600 flex items-center space-x-1.5">
                    <span>Admin Manager</span>
                    <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.2 rounded border border-amber-200 font-semibold">
                      Admin Role
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">admin@tasks.io (password: admin123)</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transform group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                id="demo-login-alex-btn"
                type="button"
                onClick={() => handleQuickDemoLogin('alex@tasks.io', 'alex123')}
                disabled={loading}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition-all text-xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-slate-800 group-hover:text-blue-600">Alex Morgan</div>
                  <div className="text-[11px] text-slate-500">alex@tasks.io (password: alex123)</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transform group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={onOpenArchitectureModal}
                className="text-xs text-blue-600 hover:text-blue-800 underline font-semibold"
              >
                View Python Flask + MySQL Schema Blueprint
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="md:col-span-7 bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl shadow-sm flex flex-col justify-center">
          {/* Mode Switch Tabs */}
          <div className="flex border-b border-slate-200 mb-6">
            <button
              id="auth-tab-login-btn"
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`pb-3 font-bold text-xs transition-all flex items-center space-x-2 border-b-2 mr-6 ${
                mode === 'login'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              id="auth-tab-register-btn"
              type="button"
              onClick={() => { setMode('register'); setError(null); }}
              className={`pb-3 font-bold text-xs transition-all flex items-center space-x-2 border-b-2 ${
                mode === 'register'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>

          {error && (
            <div id="auth-error-alert" className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start space-x-2 font-medium">
              <span className="font-bold">Error:</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="register-name-input"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="auth-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tasks.io"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-10 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Account Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('user')}
                    className={`p-2.5 rounded-lg border text-xs font-medium text-left flex items-center space-x-2 transition-all ${
                      role === 'user'
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <UserIcon className="w-4 h-4 shrink-0 text-slate-500" />
                    <div>
                      <div className="font-bold text-slate-900">Standard User</div>
                      <div className="text-[10px] text-slate-500">Manage personal tasks</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-2.5 rounded-lg border text-xs font-medium text-left flex items-center space-x-2 transition-all ${
                      role === 'admin'
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900">Admin Role</div>
                      <div className="text-[10px] text-slate-500">Manage all users & tasks</div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : mode === 'login' ? (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Create My Account</span>
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
