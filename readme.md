# Task Manager App (React + Flask + Docker)

A full-stack **Task & Comment Management** application built using:

* **React (Vite)** for frontend
* **Flask (Python)** for backend API
* **Docker** for containerized deployment

This application allows users to:

* Create, edit, delete **tasks**
* Add, edit, delete **comments** on each task
* View tasks and comments in a clean, modern UI

---

## 🚀 Features

### 📝 Task Management

* Add tasks
* Edit tasks
* Delete tasks

### 💬 Comment System

* Add comments to any task
* Edit comments
* Delete comments
* Automatically refreshes comment list

### 🧩 API-Driven

* Frontend interacts with backend via REST API
* Easy to extend or integrate with a database

### 🐳 Dockerized

* Multi-stage optimized Dockerfile
* Single image runs both frontend & backend

---

## 📁 Project Structure

```
project/
│── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── __init__.py
│
│── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│        ├── App.jsx
│        ├── App.css
│        └── main.jsx
│
│── Dockerfile
│── .dockerignore
│── README.md
```

---

## ⚙️ Backend Setup (Flask)

### 1️⃣ Install dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2️⃣ Run backend server

```bash
python app.py
```

Backend runs on:

```
http://localhost:5000
```

---

## 🎨 Frontend Setup (React + Vite)

### 1️⃣ Install dependencies

```bash
cd frontend
npm install
```

### 2️⃣ Run development server

```bash
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

Vite proxy automatically forwards API traffic to Flask.

---

## 🐳 Running the App With Docker

### Build Docker image

```bash
docker build -t task-manager-app .
```

### Run container

```bash
docker run --rm -p 5000:5000 task-manager-app
```

Open in browser:

```
http://localhost:5000
```

Flask will serve both the built React UI and the API.

---

## 🔗 API Endpoints

### 📌 Task Endpoints

| Method | Endpoint          | Description     |
| ------ | ----------------- | --------------- |
| GET    | `/api/tasks`      | Get all tasks   |
| POST   | `/api/tasks`      | Create new task |
| GET    | `/api/tasks/<id>` | Get a task      |
| PUT    | `/api/tasks/<id>` | Update a task   |
| DELETE | `/api/tasks/<id>` | Delete a task   |

### 📌 Comment Endpoints

| Method | Endpoint                        | Description             |
| ------ | ------------------------------- | ----------------------- |
| GET    | `/api/tasks/<task_id>/comments` | Get comments for a task |
| POST   | `/api/tasks/<task_id>/comments` | Add a comment           |
| PUT    | `/api/comments/<comment_id>`    | Edit a comment          |
| DELETE | `/api/comments/<comment_id>`    | Delete a comment        |

---

## 🧪 Testing the API

### Create a task

```bash
curl -X POST http://localhost:5000/api/tasks \
-H "Content-Type: application/json" \
-d '{"title": "Test Task"}'
```

### Get all tasks

```bash
curl http://localhost:5000/api/tasks
```

### Add comment

```bash
curl -X POST http://localhost:5000/api/tasks/1/comments \
-H "Content-Type: application/json" \
-d '{"text": "Nice work!", "author": "User"}'
```

---

## 🎨 UI Styling

All modern UI styling is located in:

```
frontend/src/App.css
```

You can customize:

* Colors
* Spacing
* Shadows
* Buttons
* Cards

---

## 🛠️ Technologies Used

* React (Vite)
* Flask
* Docker
* JavaScript (ES6+)
* Python 3
* CSS

---

## 🤝 Contributing

Feel free to fork and improve this project.
Suggestions for enhancements:

* Database support (SQLite / PostgreSQL)
* JWT authentication
* Dark mode
* Pagination
* Better UI/UX animations

---

## 📄 License

This project is free to use for learning, interviews, and assignments.
