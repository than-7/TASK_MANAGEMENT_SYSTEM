import { Router, Request, Response } from 'express';

export const referenceRouter = Router();

export interface CodeFile {
  path: string;
  name: string;
  category: 'core' | 'database' | 'models' | 'routes' | 'templates' | 'static' | 'utils';
  language: string;
  content: string;
  description: string;
}

const pythonFlaskArchitectureFiles: CodeFile[] = [
  {
    path: 'app.py',
    name: 'app.py',
    category: 'core',
    language: 'python',
    description: 'Flask application factory, configuration loader, and blueprint registrar',
    content: `"""
Task Management System - Main Application Entrypoint
Flask + MySQL + REST Controllers
"""
from flask import Flask, render_to_response, redirect, url_for
from config import Config
from routes.auth_routes import auth_bp
from routes.task_routes import task_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(task_bp, url_prefix='/tasks')

    @app.route('/')
    def index():
        return redirect(url_for('task_bp.dashboard'))

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
`
  },
  {
    path: 'config.py',
    name: 'config.py',
    category: 'core',
    language: 'python',
    description: 'Database credentials, secret key, and environment configuration',
    content: `import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'super-secret-task-management-key-2026'
    
    # MySQL Database Configurations
    MYSQL_HOST = os.environ.get('MYSQL_HOST') or 'localhost'
    MYSQL_PORT = int(os.environ.get('MYSQL_PORT') or 3306)
    MYSQL_USER = os.environ.get('MYSQL_USER') or 'root'
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD') or 'password123'
    MYSQL_DB = os.environ.get('MYSQL_DB') or 'task_management_db'
    MYSQL_CURSORCLASS = 'DictCursor'
`
  },
  {
    path: 'database/schema.sql',
    name: 'schema.sql',
    category: 'database',
    language: 'sql',
    description: 'MySQL DDL schema with relational tables, foreign keys, and indexes',
    content: `-- Task Management System Schema
CREATE DATABASE IF NOT EXISTS task_management_db;
USE task_management_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in-progress', 'done') NOT NULL DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_status (user_id, status),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pre-seed admin and sample user
INSERT IGNORE INTO users (id, name, email, password_hash, role) VALUES 
(1, 'Admin Manager', 'admin@tasks.io', '$2b$12$e8x/kZ1q8wY9...', 'admin'),
(2, 'Alex Morgan', 'alex@tasks.io', '$2b$12$u5y/jM2r1xZ8...', 'user');
`
  },
  {
    path: 'utils/db.py',
    name: 'db.py',
    category: 'utils',
    language: 'python',
    description: 'MySQL connection helper and connection pooling manager',
    content: `import mysql.connector
from mysql.connector import pooling
from config import Config

# Initialize connection pool
db_pool = pooling.MySQLConnectionPool(
    pool_name="task_pool",
    pool_size=10,
    host=Config.MYSQL_HOST,
    port=Config.MYSQL_PORT,
    user=Config.MYSQL_USER,
    password=Config.MYSQL_PASSWORD,
    database=Config.MYSQL_DB
)

def get_db_connection():
    """Obtains a connection from pool"""
    return db_pool.get_connection()

def execute_query(query, params=(), fetchone=False, fetchall=False, commit=False):
    """Utility wrapper for executing parameterized MySQL queries"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params)
        if commit:
            conn.commit()
            last_id = cursor.lastrowid
            return last_id
        if fetchone:
            return cursor.fetchone()
        if fetchall:
            return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()
`
  },
  {
    path: 'models/user_model.py',
    name: 'user_model.py',
    category: 'models',
    language: 'python',
    description: 'User table operations and bcrypt password hashing verification',
    content: `import bcrypt
from utils.db import execute_query

class UserModel:
    @staticmethod
    def create_user(name, email, password, role='user'):
        password_bytes = password.encode('utf-8')
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password_bytes, salt).decode('utf-8')
        
        query = "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)"
        user_id = execute_query(query, (name, email, hashed, role), commit=True)
        return user_id

    @staticmethod
    def find_by_email(email):
        query = "SELECT * FROM users WHERE email = %s"
        return execute_query(query, (email,), fetchone=True)

    @staticmethod
    def find_by_id(user_id):
        query = "SELECT id, name, email, role, created_at FROM users WHERE id = %s"
        return execute_query(query, (user_id,), fetchone=True)

    @staticmethod
    def verify_password(plain_password, password_hash):
        return bcrypt.checkpw(plain_password.encode('utf-8'), password_hash.encode('utf-8'))
`
  },
  {
    path: 'models/task_model.py',
    name: 'task_model.py',
    category: 'models',
    language: 'python',
    description: 'Task CRUD operations, status updates, and user query filters',
    content: `from utils.db import execute_query

class TaskModel:
    @staticmethod
    def get_user_tasks(user_id, status=None, search=None, sort_by='due_date'):
        query = "SELECT * FROM tasks WHERE user_id = %s"
        params = [user_id]

        if status and status != 'all':
            query += " AND status = %s"
            params.append(status)

        if search:
            query += " AND (title LIKE %s OR description LIKE %s)"
            params.extend([f"%{search}%", f"%{search}%"])

        allowed_sorts = {'due_date': 'due_date ASC', 'created_at': 'created_at DESC', 'title': 'title ASC'}
        order_clause = allowed_sorts.get(sort_by, 'due_date ASC')
        query += f" ORDER BY {order_clause}"

        return execute_query(query, tuple(params), fetchall=True)

    @staticmethod
    def create_task(user_id, title, description, status='pending', priority='medium', due_date=None):
        query = """
            INSERT INTO tasks (user_id, title, description, status, priority, due_date)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        return execute_query(query, (user_id, title, description, status, priority, due_date), commit=True)

    @staticmethod
    def update_task(task_id, user_id, title, description, status, priority, due_date):
        query = """
            UPDATE tasks SET title = %s, description = %s, status = %s, priority = %s, due_date = %s
            WHERE id = %s AND user_id = %s
        """
        execute_query(query, (title, description, status, priority, due_date, task_id, user_id), commit=True)

    @staticmethod
    def update_status(task_id, user_id, status):
        query = "UPDATE tasks SET status = %s WHERE id = %s AND user_id = %s"
        execute_query(query, (status, task_id, user_id), commit=True)

    @staticmethod
    def delete_task(task_id, user_id):
        query = "DELETE FROM tasks WHERE id = %s AND user_id = %s"
        execute_query(query, (task_id, user_id), commit=True)
`
  },
  {
    path: 'routes/auth_routes.py',
    name: 'auth_routes.py',
    category: 'routes',
    language: 'python',
    description: 'Authentication controllers for login, registration, and logout sessions',
    content: `from flask import Blueprint, request, jsonify, session, render_template, redirect, url_for
from models.user_model import UserModel

auth_bp = Blueprint('auth_bp', __name__)

@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        data = request.get_json() or request.form
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')

        if not name or not email or not password:
            return jsonify({'error': 'Missing required fields'}), 400

        if UserModel.find_by_email(email):
            return jsonify({'error': 'Email already registered'}), 409

        user_id = UserModel.create_user(name, email, password)
        session['user_id'] = user_id
        session['user_name'] = name
        return jsonify({'message': 'Registration successful', 'redirect': url_for('task_bp.dashboard')})

    return render_template('register.html')

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json() or request.form
        email = data.get('email')
        password = data.get('password')

        user = UserModel.find_by_email(email)
        if not user or not UserModel.verify_password(password, user['password_hash']):
            return jsonify({'error': 'Invalid email or password'}), 401

        session['user_id'] = user['id']
        session['user_name'] = user['name']
        session['role'] = user['role']
        return jsonify({'message': 'Login successful', 'redirect': url_for('task_bp.dashboard')})

    return render_template('login.html')

@auth_bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('auth_bp.login'))
`
  },
  {
    path: 'routes/task_routes.py',
    name: 'task_routes.py',
    category: 'routes',
    language: 'python',
    description: 'Task CRUD endpoints and AJAX JSON API for dynamic UI updates',
    content: `from flask import Blueprint, request, jsonify, session, render_template, redirect, url_for
from functools import wraps
from models.task_model import TaskModel

task_bp = Blueprint('task_bp', __name__)

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('auth_bp.login'))
        return f(*args, **kwargs)
    return decorated_function

@task_bp.route('/dashboard')
@login_required
def dashboard():
    return render_template('dashboard.html', user_name=session.get('user_name'))

@task_bp.route('/api/list', methods=['GET'])
@login_required
def api_list_tasks():
    status = request.args.get('status', 'all')
    search = request.args.get('search', '')
    sort_by = request.args.get('sort', 'due_date')
    tasks = TaskModel.get_user_tasks(session['user_id'], status=status, search=search, sort_by=sort_by)
    return jsonify({'tasks': tasks})

@task_bp.route('/api/create', methods=['POST'])
@login_required
def api_create_task():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description', '')
    status = data.get('status', 'pending')
    priority = data.get('priority', 'medium')
    due_date = data.get('due_date')

    if not title:
        return jsonify({'error': 'Title is required'}), 400

    task_id = TaskModel.create_task(session['user_id'], title, description, status, priority, due_date)
    return jsonify({'message': 'Task created', 'task_id': task_id}), 201

@task_bp.route('/api/<int:task_id>/status', methods=['PATCH'])
@login_required
def api_update_status(task_id):
    data = request.get_json()
    status = data.get('status')
    if status not in ['pending', 'in-progress', 'done']:
        return jsonify({'error': 'Invalid status'}), 400

    TaskModel.update_status(task_id, session['user_id'], status)
    return jsonify({'message': 'Status updated'})

@task_bp.route('/api/<int:task_id>/delete', methods=['DELETE'])
@login_required
def api_delete_task(task_id):
    TaskModel.delete_task(task_id, session['user_id'])
    return jsonify({'message': 'Task deleted'})
`
  },
  {
    path: 'static/js/app.js',
    name: 'app.js',
    category: 'static',
    language: 'javascript',
    description: 'Dynamic AJAX fetch() handlers for real-time task operations without page reload',
    content: `// Asynchronous DOM manager with JS fetch()
async function fetchTasks() {
    const status = document.getElementById('filter-status').value;
    const search = document.getElementById('search-input').value;
    const res = await fetch(\`/tasks/api/list?status=\${status}&search=\${encodeURIComponent(search)}\`);
    const data = await res.json();
    renderTaskList(data.tasks);
}

async function updateTaskStatus(taskId, newStatus) {
    const res = await fetch(\`/tasks/api/\${taskId}/status\`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
        fetchTasks(); // Real-time refresh without page reload
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    const res = await fetch(\`/tasks/api/\${taskId}/delete\`, { method: 'DELETE' });
    if (res.ok) {
        fetchTasks();
    }
}
`
  }
];

referenceRouter.get('/architecture-files', (_req: Request, res: Response) => {
  res.json({ files: pythonFlaskArchitectureFiles });
});
