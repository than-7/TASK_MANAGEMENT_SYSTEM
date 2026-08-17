import { Router, Response } from 'express';
import { db } from '../db';
import { authMiddleware, AuthenticatedRequest } from './auth';
import { TaskStatus, TaskPriority } from '../../src/types';

export const taskRouter = Router();

// Apply auth middleware to all task routes
taskRouter.use(authMiddleware);

// Helper to compute overdue tasks
function isOverdue(dueDateStr: string, status: TaskStatus): boolean {
  if (status === 'done') return false;
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

function isDueToday(dueDateStr: string): boolean {
  if (!dueDateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dueDateStr === today;
}

// GET /api/tasks - Retrieve user tasks with filters & sorting
taskRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    let tasks = db.getTasksByUserId(user.id);

    const { status, priority, search, sortBy, sortOrder } = req.query;

    // Filter by status
    if (status && status !== 'all') {
      tasks = tasks.filter(t => t.status === status);
    }

    // Filter by priority
    if (priority && priority !== 'all') {
      tasks = tasks.filter(t => t.priority === priority);
    }

    // Filter by search query (title, description, tags)
    if (typeof search === 'string' && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      tasks = tasks.filter(t => 
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.tags && t.tags.some(tag => tag.toLowerCase().includes(q)))
      );
    }

    // Sorting
    const sortField = (typeof sortBy === 'string' ? sortBy : 'dueDate') as 'dueDate' | 'createdAt' | 'title' | 'priority';
    const order = sortOrder === 'desc' ? -1 : 1;

    const priorityOrder: Record<TaskPriority, number> = {
      urgent: 4,
      high: 3,
      medium: 2,
      low: 1
    };

    tasks.sort((a, b) => {
      if (sortField === 'priority') {
        const pA = priorityOrder[a.priority] || 0;
        const pB = priorityOrder[b.priority] || 0;
        return (pA - pB) * order;
      }
      if (sortField === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return (a.dueDate.localeCompare(b.dueDate)) * order;
      }
      if (sortField === 'title') {
        return (a.title.localeCompare(b.title)) * order;
      }
      // default createdAt
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * order;
    });

    res.json({
      tasks,
      count: tasks.length
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/stats/summary - Summary numbers for dashboard
taskRouter.get('/stats/summary', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const allUserTasks = db.getTasksByUserId(user.id);

    const total = allUserTasks.length;
    const pending = allUserTasks.filter(t => t.status === 'pending').length;
    const inProgress = allUserTasks.filter(t => t.status === 'in-progress').length;
    const done = allUserTasks.filter(t => t.status === 'done').length;
    const overdue = allUserTasks.filter(t => isOverdue(t.dueDate, t.status)).length;
    const dueToday = allUserTasks.filter(t => t.status !== 'done' && isDueToday(t.dueDate)).length;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    res.json({
      total,
      pending,
      inProgress,
      done,
      overdue,
      dueToday,
      completionRate
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch task metrics' });
  }
});

// GET /api/tasks/:id - Get specific task
taskRouter.get('/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const task = db.getTaskById(req.params.id);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    // Check ownership or admin
    if (task.userId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Unauthorized to view this task' });
      return;
    }

    res.json({ task });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to retrieve task' });
  }
});

// POST /api/tasks - Create task
taskRouter.post('/', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { title, description, status, priority, dueDate, tags, subtasks } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    const validStatuses: TaskStatus[] = ['pending', 'in-progress', 'done'];
    const validPriorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

    const taskStatus: TaskStatus = validStatuses.includes(status) ? status : 'pending';
    const taskPriority: TaskPriority = validPriorities.includes(priority) ? priority : 'medium';

    const newTask = db.createTask({
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      title: title.trim(),
      description: description ? description.trim() : '',
      status: taskStatus,
      priority: taskPriority,
      dueDate: dueDate || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      tags: Array.isArray(tags) ? tags.filter(Boolean).map(t => String(t).trim()) : [],
      subtasks: Array.isArray(subtasks) ? subtasks : []
    });

    res.status(201).json({
      message: 'Task created successfully',
      task: newTask
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create task' });
  }
});

// PUT /api/tasks/:id - Update task details
taskRouter.put('/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const existing = db.getTaskById(req.params.id);

    if (!existing) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    if (existing.userId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Unauthorized to update this task' });
      return;
    }

    const { title, description, status, priority, dueDate, tags, subtasks } = req.body;

    const updates: any = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (tags !== undefined) updates.tags = Array.isArray(tags) ? tags.filter(Boolean) : [];
    if (subtasks !== undefined) updates.subtasks = Array.isArray(subtasks) ? subtasks : [];

    const updated = db.updateTask(req.params.id, updates);

    res.json({
      message: 'Task updated successfully',
      task: updated
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update task' });
  }
});

// PATCH /api/tasks/:id/status - Quick status toggle (AJAX / Real-time updates)
taskRouter.patch('/:id/status', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const existing = db.getTaskById(req.params.id);

    if (!existing) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    if (existing.userId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Unauthorized to update status' });
      return;
    }

    const { status } = req.body;
    const validStatuses: TaskStatus[] = ['pending', 'in-progress', 'done'];

    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      return;
    }

    const updated = db.updateTask(req.params.id, { status });

    res.json({
      message: `Task status updated to ${status}`,
      task: updated
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to change task status' });
  }
});

// DELETE /api/tasks/:id - Delete single task
taskRouter.delete('/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const existing = db.getTaskById(req.params.id);

    if (!existing) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    if (existing.userId !== user.id && user.role !== 'admin') {
      res.status(403).json({ error: 'Unauthorized to delete this task' });
      return;
    }

    db.deleteTask(req.params.id);

    res.json({
      message: 'Task deleted successfully',
      id: req.params.id
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete task' });
  }
});

// POST /api/tasks/bulk-status - Bulk status update
taskRouter.post('/bulk-status', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { ids, status } = req.body;
    if (!Array.isArray(ids) || ids.length === 0 || !status) {
      res.status(400).json({ error: 'Array of task IDs and new status are required.' });
      return;
    }

    const count = db.updateMultipleTaskStatus(ids, status);
    res.json({ message: `Updated ${count} tasks to ${status}`, count });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed bulk status update' });
  }
});

// POST /api/tasks/bulk-delete - Bulk delete
taskRouter.post('/bulk-delete', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({ error: 'Array of task IDs is required.' });
      return;
    }

    const count = db.deleteMultipleTasks(ids);
    res.json({ message: `Deleted ${count} tasks`, count });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed bulk delete' });
  }
});
