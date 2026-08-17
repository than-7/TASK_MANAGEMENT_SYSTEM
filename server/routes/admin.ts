import { Router, Response } from 'express';
import { db } from '../db';
import { adminMiddleware, AuthenticatedRequest } from './auth';
import { UserWithStats, AdminStats, TaskStatus } from '../../src/types';

export const adminRouter = Router();

// Apply adminMiddleware to all routes
adminRouter.use(adminMiddleware);

function isOverdue(dueDateStr: string, status: TaskStatus): boolean {
  if (status === 'done') return false;
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

// GET /api/admin/users - All registered users with individual task metrics
adminRouter.get('/users', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const rawUsers = db.getUsers();
    const allTasks = db.getTasks();

    const usersWithStats: UserWithStats[] = rawUsers.map(u => {
      const userTasks = allTasks.filter(t => t.userId === u.id);
      const { passwordHash: _, ...safeUser } = u;
      return {
        ...safeUser,
        taskCount: userTasks.length,
        completedCount: userTasks.filter(t => t.status === 'done').length,
        pendingCount: userTasks.filter(t => t.status === 'pending').length,
        inProgressCount: userTasks.filter(t => t.status === 'in-progress').length
      };
    });

    res.json({ users: usersWithStats });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch user list' });
  }
});

// GET /api/admin/tasks - All tasks across all users
adminRouter.get('/tasks', (req: AuthenticatedRequest, res: Response) => {
  try {
    let tasks = [...db.getTasks()];
    const { status, priority, search, userId } = req.query;

    if (userId && typeof userId === 'string') {
      tasks = tasks.filter(t => t.userId === userId);
    }

    if (status && status !== 'all') {
      tasks = tasks.filter(t => t.status === status);
    }

    if (priority && priority !== 'all') {
      tasks = tasks.filter(t => t.priority === priority);
    }

    if (typeof search === 'string' && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      tasks = tasks.filter(t => 
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.userName && t.userName.toLowerCase().includes(q)) ||
        (t.userEmail && t.userEmail.toLowerCase().includes(q))
      );
    }

    res.json({ tasks, total: tasks.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch all tasks' });
  }
});

// GET /api/admin/stats - System-wide stats overview
adminRouter.get('/stats', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const users = db.getUsers();
    const tasks = db.getTasks();

    const totalUsers = users.length;
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const overdueTasks = tasks.filter(t => isOverdue(t.dueDate, t.status)).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const stats: AdminStats = {
      totalUsers,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      completionRate
    };

    res.json({ stats });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to calculate stats' });
  }
});

// DELETE /api/admin/users/:id - Delete a user
adminRouter.delete('/users/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentAdmin = req.user!;
    if (req.params.id === currentAdmin.id) {
      res.status(400).json({ error: 'You cannot delete your own admin account.' });
      return;
    }

    const success = db.deleteUser(req.params.id);
    if (!success) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ message: 'User and all associated tasks deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete user' });
  }
});

// POST /api/admin/reset-data - Reset database to initial seed
adminRouter.post('/reset-data', (_req: AuthenticatedRequest, res: Response) => {
  try {
    db.resetToDefault();
    res.json({ message: 'Database reset to default seed data successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to reset database' });
  }
});
