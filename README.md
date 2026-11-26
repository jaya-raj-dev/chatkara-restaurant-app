# 🍽️ Chatkara – Restaurant Inventory & Billing Management System

Chatkara is a full-stack restaurant management application designed to simplify daily restaurant operations, including inventory management, menu management, order management, and billing.

The application is built using Angular, Python FastAPI, and PostgreSQL.

## 🚀 Features

- **Inventory Management:** Manage restaurant inventory and stock information.
- **Menu Management:** Manage food items and menu details.
- **Order Management:** Handle and manage restaurant orders.
- **Settings:** Application settings and configuration.
- **REST API Integration:** Angular frontend communicates with the Python backend.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | Angular |
| Programming Language | TypeScript |
| UI | HTML, CSS |
| Backend | Python |
| Backend Framework | FastAPI |
| API Server | Uvicorn |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Driver | Psycopg |
| Version Control | Git & GitHub |

## ⚙️ Prerequisites

Install the following software:

- Node.js and npm
- Python 3
- PostgreSQL
- Git

## 💻 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/jaya-raj-dev/chatkara-restaurant-app.git

cd chatkara-restaurant-app
```

### 2. Frontend Setup – Angular

Open the first terminal in the project root directory.

Install dependencies:

```bash
npm install
```

Start the Angular application:

```bash
npx ng serve -o
```

Frontend URL:

http://localhost:4200

### 3. Backend Setup – Python FastAPI

Open a second terminal.

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

### 4. PostgreSQL Database Setup

Chatkara uses PostgreSQL as its database.

1. Install and start PostgreSQL.
2. Create the required application database.
3. Configure the database connection settings in `backend/.env`.
4. Ensure the database configuration matches the connection settings used in `backend/app/database.py`.

Never commit database passwords or environment credentials to GitHub.

### 5. API Documentation

FastAPI provides interactive API documentation through Swagger UI.

Once the backend is running, visit:

http://127.0.0.1:8000/docs

You can explore and test the available API endpoints.

## ▶️ Running the Complete Application

Run both applications in separate terminals.

**Terminal 1 – Angular Frontend**

```bash
npx ng serve -o
```

**Terminal 2 – Python Backend**

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

Application URLs:

- Frontend: http://localhost:4200
- Backend: http://127.0.0.1:8000
- API Documentation: http://127.0.0.1:8000/docs

## 🔐 Security

- Database credentials are stored in a local `.env` file.
- Python virtual environments are excluded from Git.
- Sensitive configuration files should never be uploaded to GitHub.

## 👩‍💻 Developer

**Jaya Raj**

Full Stack Developer | Angular | Python | PostgreSQL

GitHub: https://github.com/jaya-raj-dev

## 📌 Repository

https://github.com/jaya-raj-dev/chatkara-restaurant-app

---

**Chatkara – Restaurant Inventory & Billing Management System**

Built with Angular, Python, and PostgreSQL.