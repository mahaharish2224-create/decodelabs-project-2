# 📝 To-Do List Backend API

A beginner-friendly REST API for managing to-do tasks, built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. Built as a college / internship project.

---

## 📁 Folder Structure

```
todo-backend-api/
├── config/
│   └── db.js                # MongoDB connection logic
├── controllers/
│   └── taskController.js    # Business logic for each endpoint
├── middleware/
│   ├── asyncHandler.js      # Wraps async controllers, avoids repetitive try/catch
│   ├── errorHandler.js      # Global error handler (last middleware in the chain)
│   └── validateTask.js      # Validates request body before hitting the DB
├── models/
│   └── Task.js               # Mongoose schema/model for a Task
├── routes/
│   └── taskRoutes.js        # Maps URLs + HTTP methods to controller functions
├── .env.example              # Template for environment variables
├── .gitignore
├── package.json
├── postman_collection.json  # Import into Postman to test all endpoints
├── server.js                 # App entry point
└── README.md
```

**Why this structure?** It follows the **MVC-ish pattern** commonly used in Express apps: Models (data shape) → Controllers (logic) → Routes (URL mapping), with Middleware and Config kept separate. This makes the code easy to navigate and is exactly what interviewers/professors expect to see.

---

## ⚙️ Prerequisites

Install these before starting:
1. **Node.js** (v18+) — [nodejs.org](https://nodejs.org)
2. **MongoDB** — either:
   - Install locally ([MongoDB Community Server](https://www.mongodb.com/try/download/community)), OR
   - Use a free cloud database at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (recommended for beginners — no local install needed)
3. **Postman** (optional, for testing) — [postman.com](https://www.postman.com/downloads/)

---

## 🚀 Setup Instructions (Step by Step)

### 1. Extract the project and open a terminal in that folder
```bash
cd todo-backend-api
```

### 2. Install dependencies
This reads `package.json` and downloads all required libraries into a `node_modules` folder.
```bash
npm install
```

### 3. Create your `.env` file
Copy the example file and rename it:
```bash
cp .env.example .env
```
(On Windows, just duplicate `.env.example` and rename it to `.env`)

Open `.env` and set your MongoDB connection string:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/todo-db
```
If using MongoDB Atlas instead, paste your Atlas connection string (found under "Connect" → "Connect your application" in the Atlas dashboard).

### 4. Start MongoDB (if running locally)
```bash
mongod
```
(Skip this step if you're using MongoDB Atlas — it's already running in the cloud.)

### 5. Run the server
For development (auto-restarts when you save a file):
```bash
npm run dev
```
Or for a normal start:
```bash
npm start
```

You should see:
```
✅ MongoDB Connected: 127.0.0.1
🚀 Server running on http://localhost:5000
```

### 6. Test it
Open your browser to `http://localhost:5000` — you should see a welcome JSON message. Then use Postman (import `postman_collection.json`) or `curl` to try the endpoints below.

---

## 📚 API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint              | Description              |
|--------|------------------------|---------------------------|
| POST   | `/tasks`               | Create a new task        |
| GET    | `/tasks`               | Get all tasks             |
| GET    | `/tasks/:id`           | Get a single task by ID  |
| PUT    | `/tasks/:id`           | Update a task             |
| DELETE | `/tasks/:id`           | Delete a task             |
| PATCH  | `/tasks/:id/complete`  | Mark a task as completed |

Optional query params for `GET /tasks`: `?status=Pending`, `?priority=High`, `?sortBy=-createdAt`

### Task Fields

| Field       | Type   | Required | Notes                                  |
|-------------|--------|----------|------------------------------------------|
| title       | String | ✅ Yes   | 3–100 characters                         |
| description | String | ❌ No    | Up to 500 characters                    |
| priority    | String | ❌ No    | `Low`, `Medium`, or `High` (default: Medium) |
| dueDate     | Date   | ✅ Yes   | e.g. `"2026-07-20"`                     |
| status      | String | ❌ No    | `Pending` or `Completed` (default: Pending) |
| createdAt   | Date   | auto     | Set automatically by Mongoose           |
| updatedAt   | Date   | auto     | Updated automatically on every change  |

---

## 🧪 Sample Requests & Responses

### 1. Create a Task — `POST /tasks`
**Request body:**
```json
{
  "title": "Finish IT Assignment",
  "description": "Complete the DBMS assignment on normalization",
  "priority": "High",
  "dueDate": "2026-07-20"
}
```
**Response — `201 Created`:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "66a1f0c2e4b0a1a2b3c4d5e6",
    "title": "Finish IT Assignment",
    "description": "Complete the DBMS assignment on normalization",
    "priority": "High",
    "dueDate": "2026-07-20T00:00:00.000Z",
    "status": "Pending",
    "createdAt": "2026-07-14T10:00:00.000Z",
    "updatedAt": "2026-07-14T10:00:00.000Z",
    "__v": 0
  }
}
```

### 2. Get All Tasks — `GET /tasks`
**Response — `200 OK`:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "66a1f0c2e4b0a1a2b3c4d5e6",
      "title": "Finish IT Assignment",
      "priority": "High",
      "status": "Pending",
      "dueDate": "2026-07-20T00:00:00.000Z",
      "createdAt": "2026-07-14T10:00:00.000Z",
      "updatedAt": "2026-07-14T10:00:00.000Z"
    }
  ]
}
```

### 3. Get a Single Task — `GET /tasks/:id`
**Response if not found — `404 Not Found`:**
```json
{
  "success": false,
  "message": "Task not found with id 66a1f0c2e4b0a1a2b3c4d5e6"
}
```

### 4. Update a Task — `PUT /tasks/:id`
**Request body:**
```json
{
  "title": "Finish IT Assignment (Updated)",
  "priority": "Medium"
}
```
**Response — `200 OK`:** returns the updated task document.

### 5. Mark Task Completed — `PATCH /tasks/:id/complete`
**Response — `200 OK`:**
```json
{
  "success": true,
  "message": "Task marked as completed",
  "data": { "status": "Completed", "...": "rest of task fields" }
}
```

### 6. Delete a Task — `DELETE /tasks/:id`
**Response — `200 OK`:**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {}
}
```

### Validation Error Example — `400 Bad Request`
Sending `POST /tasks` with an empty title:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required and cannot be empty",
    "Due date is required"
  ]
}
```

---

## 🧠 Key Concepts Used (for your project report/viva)

- **REST API** — endpoints follow REST conventions (resource-based URLs + correct HTTP verbs).
- **MVC-style structure** — Model (schema), Controller (logic), Routes (URL mapping).
- **Middleware chain** — Express processes requests through a pipeline: logger → validator → controller → error handler.
- **Mongoose schema validation** — enforced both in custom middleware AND at the database level (`enum`, `required`, `minlength`) as a safety net.
- **Async/await with centralized error handling** — `asyncHandler.js` avoids repeating try/catch in every controller.
- **Proper HTTP status codes** — `200` OK, `201` Created, `400` Bad Request, `404` Not Found, `500` Server Error.
- **Environment variables** — secrets/config (`PORT`, `MONGO_URI`) kept out of source code via `.env`.

---

## 🛠️ Testing with Postman

1. Open Postman → Import → select `postman_collection.json`.
2. After creating a task, copy its `_id` from the response.
3. Click the collection's variables tab and paste it into `taskId`.
4. Now "Get Single Task", "Update Task", "Complete Task", and "Delete Task" will all work against that real task.

## 🛠️ Testing with curl (alternative)
```bash
# Create a task
curl -X POST http://localhost:5000/tasks -H "Content-Type: application/json" -d "{\"title\":\"Read a book\",\"dueDate\":\"2026-08-01\"}"

# Get all tasks
curl http://localhost:5000/tasks
```

---

## 📌 Possible Future Improvements
- User authentication (JWT) so each user only sees their own tasks
- Pagination for `GET /tasks`
- Search by title (text index in MongoDB)
- Unit tests with Jest + Supertest
