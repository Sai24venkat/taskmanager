# Task Manager — Full-Stack Application

A production-ready full-stack Task Manager with Node.js/Express backend and React/Vite frontend.

## 🚀 Tech Stack

| Layer      | Technology                                      |
|------------|------------------------------------------------|
| Backend    | Node.js, Express.js, MongoDB, Mongoose          |
| Auth       | JWT, bcryptjs, Role-Based Access Control        |
| Validation | Joi, express-mongo-sanitize, helmet             |
| Docs       | Swagger UI (OpenAPI 3.0)                        |
| Frontend   | React 18, Vite, React Router v6, Axios          |
| Styling    | Vanilla CSS (dark theme, animations)            |

---

## 📁 Folder Structure

```
backendproject/
├── backend/
│   ├── src/
│   │   ├── config/         # db.js, swagger.js
│   │   ├── controllers/    # authController.js, taskController.js
│   │   ├── middleware/     # authMiddleware.js, roleMiddleware.js, validate.js, errorHandler.js
│   │   ├── models/         # User.js, Task.js
│   │   ├── routes/         # authRoutes.js, taskRoutes.js
│   │   ├── validators/     # authValidator.js, taskValidator.js
│   │   └── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axios instance + helpers
│   │   ├── components/     # TaskModal.jsx
│   │   ├── context/        # AuthContext.jsx
│   │   ├── pages/          # Login.jsx, Register.jsx, Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
├── docker-compose.yml
├── postman_collection.json
└── README.md
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on port `27017` (or update `MONGO_URI` in `.env`)

### 1. Backend

```bash
cd backend
cp .env.example .env   # Edit MONGO_URI and JWT_SECRET if needed
npm install
npm run dev            # Runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev            # Runs on http://localhost:5173
```

### 3. Open

| URL | Description |
|-----|-------------|
| http://localhost:5173 | React Frontend |
| http://localhost:5000/api/v1/health | API health check |
| http://localhost:5000/api/v1/docs | Swagger UI |

---

## 🐳 Docker (All-in-one)

```bash
# From project root
docker-compose up --build
```

- Frontend → http://localhost:5173
- Backend  → http://localhost:5000
- MongoDB  → localhost:27017

---

## 🔐 Environment Variables

Copy `backend/.env.example` → `backend/.env` and fill in:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/taskmanager` | MongoDB connection string |
| `JWT_SECRET` | *(required)* | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token expiry |
| `NODE_ENV` | `development` | `development` or `production` |

---

## 📡 API Endpoints

### Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Register new user |
| POST | `/login` | — | Login, receive JWT |
| GET | `/me` | ✅ | Get current user |

### Tasks (`/api/v1/tasks`)

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/` | ✅ | any | List tasks (paginated, filterable) |
| GET | `/:id` | ✅ | any | Get single task |
| POST | `/` | ✅ | any | Create task |
| PUT | `/:id` | ✅ | creator/admin | Update task |
| DELETE | `/:id` | ✅ | **admin only** | Delete task |

---

## 🔒 Role-Based Access Control

| Action | User | Admin |
|--------|------|-------|
| Register / Login | ✅ | ✅ |
| View tasks | ✅ | ✅ |
| Create tasks | ✅ | ✅ |
| Edit own task | ✅ | ✅ |
| Edit any task | ❌ | ✅ |
| **Delete task** | ❌ | ✅ |

---

## 📚 API Documentation

Interactive Swagger docs available at **http://localhost:5000/api/v1/docs** after starting the backend.

---

## 🧪 Testing with Postman

Import `postman_collection.json` from the project root into Postman. The collection includes all endpoints with example request bodies.

---

## 🛡 Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT authentication on all protected routes
- MongoDB query injection prevention (`express-mongo-sanitize`)
- Security headers (`helmet`)
- Input validation with Joi (all create/update endpoints)
- Role-based middleware on delete endpoint

---

## 📈 Scalability & Future-Proofing Note

This application is designed with scalability in mind:

1. **Modular Architecture**: The codebase follows an MVC-like pattern, keeping routes, controllers, models, and validators strictly separated. New entities (e.g., Categories, Comments) can be added as isolated modules without disrupting existing logic.
2. **Stateless Authentication**: By using JWTs, the backend remains completely stateless. This allows for horizontal scaling (adding more Node.js instances behind a load balancer) without worrying about shared server sessions.
3. **Database Scalability**: MongoDB naturally supports horizontal scaling via sharding and replica sets. The `express-mongo-sanitize` package is utilized to prevent NoSQL injection, ensuring the data layer remains secure at scale.
4. **Containerization**: Full Docker support (with `docker-compose`) ensures the application runs consistently across any environment, making it easy to deploy to managed container services like AWS ECS, Google Cloud Run, or Kubernetes.
5. **Future Considerations**: For higher traffic, caching mechanisms like **Redis** could be easily integrated over the `GET /tasks` endpoint to reduce database load, and a reverse proxy (like Nginx) could be added to handle SSL termination and load balancing.
