. Technology Stack — 1 minute

Prepare this clearly:

Layer	Technology	Technical Term
Frontend	HTML, CSS, JavaScript	Client-side
Backend	Python + Flask	Server-side
API	Flask REST API	RESTful services
Database	MySQL	Relational database
Version Control	Git/GitHub	Source control
API Testing	Postman	API testing

Your résumé lists Python/JavaScript, HTML/CSS/React.js, Flask/REST APIs, MySQL/SQLite, and Git/GitHub/Postman.

C. Architecture — 2 minutes

This is very important for INFOGRASS.

Prepare this flow:

User
  ↓
Frontend
HTML / CSS / JavaScript
  ↓
HTTP Request
  ↓
Flask REST API
  ↓
Business Logic
  ↓
MySQL Database
  ↓
JSON Response
  ↓
Frontend UI
Technical words
Client
Server
HTTP request
HTTP response
REST API
Endpoint
Business logic
Database layer
JSON
CRUD
SQL query
Data persistence
Explain:

“The frontend acts as the client. When the user performs an operation such as creating a task, the frontend sends an HTTP request to the Flask REST API. The backend processes the request, performs the required business logic and interacts with MySQL. The server then returns a JSON response, which the frontend uses to update the UI.”

D. Authentication — 2 minutes

Show:

Register
   ↓
Login
   ↓
Authentication
   ↓
Authorized User
   ↓
Task Dashboard
Technical words
Authentication
Authorization
Credentials
User session
Password
Access control
Role-based access
Protected endpoint
Interview explanation

“Authentication verifies the identity of the user, while authorization determines what an authenticated user is allowed to access. In TaskFlow, users log in before accessing task management functionality, and role-based access can control different user permissions.”

Your résumé explicitly mentions secure user authentication and role-based user management for TaskFlow.

E. CRUD Operations — 3 minutes

This should be one of your strongest sections.

CRUD
C → Create
R → Read
U → Update
D → Delete
Demonstrate
Create
User enters task
        ↓
POST /api/tasks
        ↓
Flask
        ↓
MySQL INSERT

Technical words:

POST
Request body
JSON
INSERT
Validation
Read
GET /api/tasks
       ↓
SELECT
       ↓
JSON response
       ↓
Display tasks

Technical words:

GET
SELECT
Response
JSON
Data retrieval
Update
PUT /api/tasks/<id>
        ↓
UPDATE MySQL
        ↓
JSON response
Delete
DELETE /api/tasks/<id>
        ↓
DELETE FROM database
        ↓
Success response

Your résumé specifically states that your other Flask project experience includes complete CRUD operations and Flask-MySQL integration.

F. Database — 2 minutes

Be ready to explain:

MySQL
  ↓
Users Table
Tasks Table
  ↓
Primary Key
Foreign Key
Relationships
Technical vocabulary
Relational database
Table
Row
Column
Primary key
Foreign key
Relationship
SQL
INSERT
SELECT
UPDATE
DELETE
Data integrity
Persistent storage
Example explanation

“MySQL is used as the relational database for persistent storage. User and task information are stored in structured tables. Primary keys uniquely identify records, while relationships can be maintained using foreign keys.”

G. REST API — 1–2 minutes

Know these terms:

HTTP Method	Purpose
GET	Retrieve data
POST	Create data
PUT	Update data
DELETE	Delete data
Important words

Endpoint → HTTP method → Request → Validation → Business logic → Database → Response

Example:

POST /api/tasks

means:

“Create a new task.”

H. Git/GitHub — 1 minute

INFOGRASS specifically asks about Git workflow, so prepare:

git init
git status
git add .
git commit -m "Add task management features"
git branch
git checkout
git pull
git push
git log
Technical words
Repository
Commit
Branch
Merge
Remote repository
Push
Pull
Version control

Your résumé lists Git and GitHub among your tools.