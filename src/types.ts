export type TaskStatus = 'pending' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // ISO date string (YYYY-MM-DD)
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  subtasks?: { id: string; title: string; completed: boolean }[];
}

export interface TaskFilterOptions {
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  search: string;
  sortBy: 'dueDate' | 'createdAt' | 'title' | 'priority';
  sortOrder: 'asc' | 'desc';
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  done: number;
  overdue: number;
  dueToday: number;
  completionRate: number;
}

export interface AdminStats {
  totalUsers: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
}

export interface UserWithStats extends User {
  taskCount: number;
  completedCount: number;
  pendingCount: number;
  inProgressCount: number;
}
