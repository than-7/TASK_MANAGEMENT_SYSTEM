import { Router, Request, Response, NextFunction } from 'express';
import { db, hashPassword, UserRecord } from '../db';

export const authRouter = Router();

// In-memory active tokens map: token -> userId
const tokenSessionStore = new Map<string, string>();

// Seed default sessions for pre-seeded users
tokenSessionStore.set('token_admin', 'usr_admin_1');
tokenSessionStore.set('token_alex', 'usr_alex_2');
tokenSessionStore.set('token_jordan', 'usr_jordan_3');

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  let token = '';

  if (typeof authHeader === 'string') {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      token = authHeader.trim();
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }

  const userId = tokenSessionStore.get(token);
  if (!userId) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }

  const user = db.getUserById(userId);
  if (!user) {
    res.status(401).json({ error: 'User associated with session not found.' });
    return;
  }

  req.user = user;
  next();
}

export function adminMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  authMiddleware(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden. Admin privileges required.' });
      return;
    }
    next();
  });
}

// POST /api/auth/register
authRouter.post('/register', (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const newUser = db.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: assignedRole,
      passwordHash: hashPassword(password)
    });

    const token = 'tok_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    tokenSessionStore.set(token, newUser.id);

    const { passwordHash: _, ...safeUser } = newUser;

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: safeUser
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
});

// POST /api/auth/login
authRouter.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const hashedPassword = hashPassword(password);
    if (user.passwordHash !== hashedPassword) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = 'tok_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    tokenSessionStore.set(token, user.id);

    const { passwordHash: _, ...safeUser } = user;

    res.json({
      message: 'Logged in successfully.',
      token,
      user: safeUser
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Login failed' });
  }
});

// GET /api/auth/me
authRouter.get('/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { passwordHash: _, ...safeUser } = req.user;
  res.json({ user: safeUser });
});

// POST /api/auth/logout
authRouter.post('/logout', (req: Request, res: Response) => {
  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  if (typeof authHeader === 'string') {
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
    tokenSessionStore.delete(token);
  }
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/auth/demo-accounts - Helper for easy demo login
authRouter.get('/demo-accounts', (_req: Request, res: Response) => {
  const users = db.getUsers().map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role
  }));
  res.json({ accounts: users });
});
