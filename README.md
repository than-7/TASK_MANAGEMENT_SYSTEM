# TaskFlow — Task Management System

A full-stack task management web application built with **Flask**, **MySQL**, and vanilla **HTML/CSS/JavaScript**, featuring a Kanban-style board with drag-and-drop, session-based authentication, and real-time updates via `fetch()`.

---

## Features

- 🔐 **User Authentication** — Secure session-based login/register/logout
- 📋 **Kanban Board** — Drag-and-drop task management across status columns (To Do → In Progress → Done)
- ⚡ **Real-Time Updates** — Task changes reflected instantly using `fetch()`-based AJAX calls (no full page reloads)
- 🗂️ **Task CRUD** — Create, read, update, and delete tasks with fields like title, description, priority, due date, and status
- 🏗️ **MVC Architecture** — Clean separation of concerns using Flask Blueprints
- 🗄️ **MySQL Database** — Persistent storage with raw SQL queries (PyMySQL, DictCursor)

---

## Tech Stack

| Layer          | Technology                     |
|----------------|---------------------------------|
| Backend        | Python, Flask, Flask Blueprints |
| Database       | MySQL 8.0, PyMySQL (DictCursor) |
| Frontend       | HTML5, CSS3, Vanilla JavaScript |
| Auth           | Flask session-based auth        |
| Architecture   | MVC pattern                     |

---

## Project Structure

```
taskflow/
├── app/
│   ├── __init__.py          # App factory, Blueprint registration
│   ├── config.py            # App & database configuration
│   ├── models/               # Data access layer (raw SQL via PyMySQL)
│   │   ├── user_model.py
│   │   └── task_model.py
│   ├── controllers/          # Blueprints — route handlers
│   │   ├── auth_controller.py
│   │   └── task_controller.py
│   ├── static/
│   │   ├── css/
│   │   └── js/               # fetch()-based dynamic updates, drag-and-drop logic
│   └── templates/            # Jinja2 HTML templates
│       ├── auth/
│       └── tasks/
├── schema.sql                 # Database schema (tables, constraints)
├── requirements.txt
├── run.py                     # Application entry point
└── README.md
```

---

## Prerequisites

- Python 3.10+
- MySQL 8.0
- pip

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd taskflow
```

### 2. Create a virtual environment
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Set up MySQL database
```bash
mysql -u coco -p < schema.sql
```

> Convention used in this project: MySQL user `coco@localhost`. Update `app/config.py` if using a different user.

### 5. Configure environment variables
Create a `.env` file (or edit `config.py`) with:
```
DB_HOST=localhost
DB_USER=coco
DB_PASSWORD=your_password
DB_NAME=taskflow_db
SECRET_KEY=your_secret_key
```

### 6. Run the application
```bash
python run.py
```

The app will be available at `http://localhost:5000`.

---

## Database Schema (Overview)

**users**
| Column     | Type         |
|------------|--------------|
| id         | INT (PK)     |
| username   | VARCHAR(50)  |
| password   | VARCHAR(255) (hashed) |
| created_at | TIMESTAMP    |

**tasks**
| Column      | Type         |
|-------------|--------------|
| id          | INT (PK)     |
| user_id     | INT (FK → users.id) |
| title       | VARCHAR(255) |
| description | TEXT         |
| status      | ENUM('todo', 'in_progress', 'done') |
| priority    | ENUM('low', 'medium', 'high') |
| due_date    | DATE         |
| created_at  | TIMESTAMP    |

---

## API Endpoints

| Method | Endpoint              | Description                  |
|--------|------------------------|-------------------------------|
| POST   | `/auth/register`       | Register a new user           |
| POST   | `/auth/login`          | Log in a user                 |
| GET    | `/auth/logout`         | Log out the current user      |
| GET    | `/tasks/`              | Get all tasks for logged-in user |
| POST   | `/tasks/`              | Create a new task             |
| PUT    | `/tasks/<id>`          | Update a task (e.g., status via drag-and-drop) |
| DELETE | `/tasks/<id>`          | Delete a task                 |

---

## Key Implementation Notes

- **Authentication**: Session-based, with password hashing (`werkzeug.security`)
- **Drag-and-Drop**: Implemented with the native HTML5 Drag and Drop API; status updates sent via `fetch()` `PUT` requests without page reload
- **Database Access**: Raw SQL via PyMySQL with `DictCursor` (chosen over an ORM for transparency and full control over queries)
- **Blueprints**: Routes split by domain (`auth`, `tasks`) for maintainability

---

## Future Improvements

- [ ] Task categories/tags and filtering
- [ ] Due date reminders/notifications
- [ ] Multi-user task assignment/collaboration
- [ ] REST API documentation via Postman collection
- [ ] Unit tests for models and controllers

---

## Author

Built by Coco (Thanveer Ahamed H) as part of a full-stack portfolio project.

## License

This project is for educational/portfolio purposes.
