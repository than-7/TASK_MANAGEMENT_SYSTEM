# Task Management System

A full-stack task management application for creating,
assigning, updating, and tracking team tasks.

## Features

- User Registration and Login
- Secure Authentication
- Role-Based User Management
- Create Tasks
- Assign Tasks
- Update Task Status
- Track Tasks
- MySQL Database Integration
- REST API
- Responsive UI

## Technologies Used

- Python
- Flask
- HTML
- CSS
- JavaScript
- MySQL
- REST API

## Project Structure

task_management_system/
├── app.py
├── config.py
├── requirements.txt
├── .env
├── README.md
├── database/
├── models/
├── routes/
└── templates/

## Installation

1. Clone the repository
2. Create a virtual environment
3. Install dependencies
4. Configure MySQL
5. Configure environment variables
6. Run the Flask application

## How to Run

python app.py

## Database

MySQL is used for storing users and task information.

## API

GET     /tasks
POST    /tasks
PUT     /tasks/<id>
DELETE  /tasks/<id>
