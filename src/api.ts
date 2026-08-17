import { User, Task, TaskStatus, TaskPriority, TaskFilterOptions, TaskStats, AdminStats, UserWithStats } from './types';

const TOKEN_KEY = 'task_mgmt_auth_token';
const USER_KEY = 'task_mgmt_auth_user';

export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  removeToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  getUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  setUser(user: User) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      // Clear expired session
      authStorage.removeToken();
    }
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User; message: string }> {
    const res = await apiRequest<{ token: string; user: User; message: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  async register(name: string, email: string, password: string, role: 'admin' | 'user' = 'user'): Promise<{ token: string; user: User; message: string }> {
    const res = await apiRequest<{ token: string; user: User; message: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  async getMe(): Promise<{ user: User }> {
    const res = await apiRequest<{ user: User }>('/api/auth/me');
    authStorage.setUser(res.user);
    return res;
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      authStorage.removeToken();
    }
  },

  async getDemoAccounts(): Promise<{ accounts: Array<{ id: string; name: string; email: string; role: 'admin' | 'user' }> }> {
    return apiRequest('/api/auth/demo-accounts');
  },

  // Tasks
  async getTasks(filters?: Partial<TaskFilterOptions>): Promise<{ tasks: Task[]; count: number }> {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters?.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);

    const qs = params.toString();
    return apiRequest(`/api/tasks${qs ? '?' + qs : ''}`);
  },

  async getTaskStats(): Promise<TaskStats> {
    return apiRequest('/api/tasks/stats/summary');
  },

  async getTask(id: string): Promise<{ task: Task }> {
    return apiRequest(`/api/tasks/${id}`);
  },

  async createTask(task: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string;
    tags?: string[];
    subtasks?: { id: string; title: string; completed: boolean }[];
  }): Promise<{ message: string; task: Task }> {
    return apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(task)
    });
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<{ message: string; task: Task }> {
    return apiRequest(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async updateTaskStatus(id: string, status: TaskStatus): Promise<{ message: string; task: Task }> {
    return apiRequest(`/api/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async deleteTask(id: string): Promise<{ message: string; id: string }> {
    return apiRequest(`/api/tasks/${id}`, {
      method: 'DELETE'
    });
  },

  async bulkUpdateStatus(ids: string[], status: TaskStatus): Promise<{ message: string; count: number }> {
    return apiRequest('/api/tasks/bulk-status', {
      method: 'POST',
      body: JSON.stringify({ ids, status })
    });
  },

  async bulkDelete(ids: string[]): Promise<{ message: string; count: number }> {
    return apiRequest('/api/tasks/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ ids })
    });
  },

  // Admin
  async getAdminUsers(): Promise<{ users: UserWithStats[] }> {
    return apiRequest('/api/admin/users');
  },

  async getAdminTasks(params?: { status?: string; priority?: string; search?: string; userId?: string }): Promise<{ tasks: Task[]; total: number }> {
    const sp = new URLSearchParams();
    if (params?.status) sp.append('status', params.status);
    if (params?.priority) sp.append('priority', params.priority);
    if (params?.search) sp.append('search', params.search);
    if (params?.userId) sp.append('userId', params.userId);
    const qs = sp.toString();
    return apiRequest(`/api/admin/tasks${qs ? '?' + qs : ''}`);
  },

  async getAdminStats(): Promise<{ stats: AdminStats }> {
    return apiRequest('/api/admin/stats');
  },

  async deleteUser(userId: string): Promise<{ message: string }> {
    return apiRequest(`/api/admin/users/${userId}`, {
      method: 'DELETE'
    });
  },

  async resetDatabase(): Promise<{ message: string }> {
    return apiRequest('/api/admin/reset-data', {
      method: 'POST'
    });
  },

  // AI Assistant
  async getSmartTaskSuggestion(title: string, context?: string): Promise<{
    suggestedDescription: string;
    suggestedPriority: TaskPriority;
    suggestedSubtasks: { id: string; title: string; completed: boolean }[];
    suggestedTags: string[];
  }> {
    return apiRequest('/api/ai/smart-task', {
      method: 'POST',
      body: JSON.stringify({ title, context })
    });
  },

  // Architecture Files
  async getArchitectureFiles(): Promise<{ files: any[] }> {
    return apiRequest('/api/reference/architecture-files');
  }
};
