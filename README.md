# 💍 Gold Backend

> Production-ready FastAPI backend for a multi-shop jewellery management platform — built with async SQLAlchemy, MySQL, JWT auth, role-based access control, and structured logging.

![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.136+-green?logo=fastapi)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-orange?logo=mysql)
![Alembic](https://img.shields.io/badge/Alembic-migrations-blueviolet)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## 📦 Tech Stack

| Component | Library |
|-----------|---------|
| Framework | FastAPI 0.136+ |
| Server | Uvicorn |
| ORM | SQLAlchemy 2.0 (async) |
| Migrations | Alembic |
| DB Driver | aiomysql (MySQL 8+) |
| Validation | Pydantic v2 |
| Auth | python-jose + bcrypt |
| Logging | structlog |
| Testing | pytest + pytest-asyncio |

---

## 🗂️ Project Structure

```
gold_backend/
├── app/
│   ├── main.py                      # Entry point, middleware, exception handlers
│   ├── core/
│   │   ├── config.py                 # Settings (DB URL, JWT secret, etc.)
│   │   ├── security.py               # Password hashing, JWT access/refresh tokens
│   │   └── permission.py             # Role/permission dependency (check_permission)
│   ├── api/
│   │   ├── deps.py                   # Shared FastAPI dependencies (get_current_user, get_*_service)
│   │   └── v1/
│   │       ├── router.py
│   │       └── endpoints/
│   │           ├── auth.py
│   │           ├── users.py
│   │           └── branch.py
│   ├── models/                       # SQLAlchemy ORM models (User, Shop, Branch, Role...)
│   ├── schemas/                      # Pydantic request/response models
│   ├── services/                     # Business logic layer
│   ├── repositories/                 # DB query layer (CRUD)
│   ├── enum/                         # Shared enums (ShopStatus, BranchStatus, DeviceType...)
│   ├── utils/                        # Helpers (role resolution, response builders)
│   ├── db/                           # Async session factory, engine init
│   ├── middleware/                   # Custom Starlette middleware (request logging)
│   └── seeders/                      # DB seed scripts (run via `python -m app.seeders.run`)
├── tests/
│   ├── unit/
│   └── integration/
├── alembic/                          # DB migrations
│   ├── versions/
│   ├── env.py
│   └── script.py.mako
├── logs/                             # Daily log files (structlog output)
├── .env.example
├── .gitignore
├── alembic.ini
└── README.md
```

---

## ⚡ Quick Start

### 1. Clone the repository

```bash
git clone git@github-muthuramki:muthuramki/gold_backend.git
cd gold_backend
```

### 2. Create & activate virtual environment

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# Mac/Linux
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment

```bash
cp .env.example .env
# Edit .env with your actual DB credentials and JWT secret
```

### 5. Run migrations

```bash
alembic upgrade head
```

### 6. Seed initial data (optional)

```bash
python -m app.seeders.run
```

> Seeders are idempotent — safe to re-run. Existing rows are skipped, not duplicated.

### 7. Start the server

```bash
uvicorn app.main:app --reload
```

### 8. Open API docs

```
http://localhost:8000/docs      ← Swagger UI
http://localhost:8000/redoc     ← ReDoc
```

---

## 🌍 Environment Variables

Copy `.env.example` to `.env` and fill in your values.

| Variable | Description | Example |
|----------|-------------|---------|
| `SQLALCHEMY_DATABASE_URL` | Full async MySQL connection string | `mysql+aiomysql://root:root@localhost:3306/gold` |
| `JWT_SECRET` | JWT signing secret | `your-secret-key` |
| `JWT_ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token expiry in minutes | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token expiry in days | `7` |

> ⚠️ Never commit `.env` to version control. It is listed in `.gitignore`.

---

## 🗄️ Alembic Migrations

### Generate a new migration

```bash
alembic revision --autogenerate -m "describe your change"
```

### Apply migrations

```bash
alembic upgrade head
```

### Rollback one step

```bash
alembic downgrade -1
```

### View migration history

```bash
alembic history --verbose
```

### Check current revision

```bash
alembic current
```

> **Important notes:**
> - Always use `String(255)` not bare `String()` — MySQL requires a length on VARCHAR
> - Import all models in `alembic/env.py` so Alembic can detect schema changes
> - Delete old broken migration files before regenerating
> - `SQLALCHEMY_DATABASE_URL` must use the `mysql+aiomysql://` prefix for async support

---

## 🌱 Seeders

Seed scripts live in `app/seeders/` and run through a single entry point:

```bash
python -m app.seeders.run
```

Each seeder (e.g. `branch_seeder.py`) checks for existing rows before inserting, so re-running the command never creates duplicates. Add new seeders by subclassing `BaseSeeder` and registering them in `database_seeder.py`.

---

## 🔐 Roles & Access Control

Access is enforced via `check_permission(...)` dependencies on each route, backed by a `User → UserRole → Role` relationship.

| Role | Scope |
|------|-------|
| `SUPER_ADMIN` | Full access across all shops and branches |
| `SHOP_ADMIN` | Scoped to their own shop's branches only (auto-resolved from `Shop.user_id`) |

---

## 🧪 Testing

```bash
# Run all tests
pytest tests/ -v

# Run with coverage
pytest tests/ -v --cov=app

# Run only unit tests
pytest tests/unit/ -v

# Run only integration tests
pytest tests/integration/ -v
```

---

## 🏛️ Architecture Rules

| Layer | Responsibility |
|-------|----------------|
| **Routers** | Call Services only — never touch DB directly |
| **Services** | Call Repositories only — no SQLAlchemy in service layer |
| **Repositories** | Call DB only — no business logic |
| **Models** | SQLAlchemy ORM definitions only |
| **Schemas** | Pydantic request/response shapes only |

- 🔒 All secrets live in `.env` — never hardcoded in source
- ⚡ Use `async/await` everywhere — no blocking calls
- 🛡️ Always set `response_model` on endpoints to prevent data leakage
- 🔢 Version the API from day 1: `/api/v1/`
- 📋 Always validate with Pydantic schemas at the boundary

---

## 🤝 Contributing

1. **Create** your feature branch off `develop`
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. **Commit** your changes
   ```bash
   git commit -m "feat: add your feature description"
   ```
3. **Push** to your branch
   ```bash
   git push -u origin feature/your-feature-name
   ```
4. **Open a Pull Request** against `develop`

### Commit message format

| Prefix | Use for |
|--------|---------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation changes |
| `refactor:` | Code refactor |
| `test:` | Adding tests |
| `chore:` | Maintenance tasks |

---