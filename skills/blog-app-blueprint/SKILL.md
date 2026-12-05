---
name: blog-app-blueprint
description: Architecture, conventions, and phased implementation guide for the Full Stack Blog Application (Django REST Framework backend + Next.js App Router JavaScript frontend).
---

# Full Stack Blog Application — Architecture & Phased Build Guide

This skill documents the architecture, API contract, design decisions, and phase-by-phase steps used to build the Round 2 Full Stack Blog Application. Every file is intentionally kept clean, modular, and easy to explain line by line.

---

## 1. High-Level Architecture

```text
+-----------------------------------+       HTTP / JSON        +------------------------------------+
|     Next.js (App Router, JS)      |  <-------------------->  |   Django + Django REST Framework   |
|  Tailwind CSS | AuthContext | UI  |   Authorization: Bearer  |   SimpleJWT | Permissions | SQLite |
+-----------------------------------+                          +------------------------------------+
         http://localhost:3000                                          http://localhost:8000
```

### Folder Layout

```text
infiligence-blog-app/
├── backend/
│   ├── config/                  # Django project settings, root URLs, WSGI
│   ├── core/                    # Shared exception handler for uniform JSON errors
│   ├── apps/
│   │   ├── accounts/            # User registration, login, logout, token refresh, profile (/me)
│   │   └── blogs/               # Blog model, serializers, permissions, views, seed_data, tests
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages
│   │   ├── components/          # Reusable UI components
│   │   ├── context/             # AuthContext for user state & token persistence
│   │   └── lib/                 # API client (api.js) & form validators (validation.js)
│   ├── package.json
│   └── .env.example
├── skills/
│   └── blog-app-blueprint/      # This architectural blueprint skill
├── .gitignore
└── README.md
```

---

## 2. Core Design Rules

### Authentication (JWT via `djangorestframework-simplejwt`)
- Passwords are hashed using Django's built-in **PBKDF2-SHA256** (`User.objects.create_user`), never stored in plaintext.
- Login returns a short-lived **Access JWT** and a longer-lived **Refresh JWT**.
- Logout sends the refresh token to `/api/auth/logout/` where it is **blacklisted** on the server so it cannot be reused.
- Frontend attaches `Authorization: Bearer <access_token>` and transparently refreshes once on `401` if a valid refresh token exists.

### Authorization (Server-Side Ownership)
- Visitors (unauthenticated) can list blogs and view single blog details.
- Creating a blog requires authentication (`401 Unauthorized` otherwise).
- `author` is **always** set from `request.user` in `perform_create()` on the server — never accepted from the client request body.
- Editing (`PUT`) or deleting (`DELETE`) checks `IsAuthorOrReadOnly`:
  - Missing/invalid token → `401 Unauthorized`
  - Authenticated user != `blog.author` → `403 Forbidden`

### Blog Data Model
| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | Auto PK | Server-generated |
| `title` | `CharField(max_length=200)` | Required, 3–200 characters |
| `content` | `TextField` | Required, minimum 10 characters |
| `author` | `ForeignKey(User)` | Set from `request.user` on creation |
| `created_at` | `DateTimeField(auto_now_add=True)` | Set by server on creation |
| `updated_at` | `DateTimeField(auto_now=True)` | Updated by server on every edit |

### Uniform JSON Error Format (`core/exceptions.py`)
All `400`, `401`, `403`, `404`, and `500` responses return:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please fix the highlighted input errors.",
    "details": {
      "title": ["Title must be at least 3 characters long."]
    }
  }
}
```

---

## 3. Phased Build Steps

### Phase 0: Repository & Blueprint Setup
1. Create this architectural skill (`skills/blog-app-blueprint/SKILL.md`).
2. Add root `.gitignore` excluding virtualenvs, `node_modules`, `.env`, `db.sqlite3`, `.next`, and internal tool folders.
3. Initialize Git repository and create the initial commit.

### Phase 1: Backend Foundation & Error Handling
1. Create Python virtualenv and install `django`, `djangorestframework`, `djangorestframework-simplejwt`, `django-cors-headers`, `python-dotenv`.
2. Configure `config/settings.py` (DRF, SimpleJWT with token blacklist, CORS, SQLite DB, custom exception handler).
3. Implement `core/exceptions.py` for consistent `400`/`401`/`403`/`404`/`500` JSON responses.
4. Create `backend/.env.example` and `backend/requirements.txt`.

### Phase 2: Backend Authentication (`apps/accounts`)
1. Implement `RegisterSerializer` (validates unique username/email, password length, hashes via `create_user`).
2. Implement `LoginView`, `RegisterView`, `LogoutView` (blacklists refresh token), `MeView`, and wire `TokenRefreshView`.
3. Map routes under `/api/auth/`.

### Phase 3: Backend Blog CRUD, Permissions, Seed Data & Tests (`apps/blogs`)
1. Create `Blog` model and initial migrations.
2. Implement `IsAuthorOrReadOnly` permission in `apps/blogs/permissions.py`.
3. Implement `BlogSerializer` with title/content validation and read-only `author`, `created_at`, `updated_at`.
4. Implement `BlogListCreateView` (`GET` with pagination, `?search=`, `?mine=true`; `POST`) and `BlogDetailView` (`GET`, `PUT`, `DELETE`).
5. Create `python manage.py seed_data` management command for demo users and sample blogs.
6. Write `APITestCase` tests covering auth, CRUD, ownership `403`, `401`, `400`, `404`, and run `manage.py test`.

### Phase 4: Frontend Foundation & Auth UI (`frontend/`)
1. Initialize Next.js App Router project using JavaScript and Tailwind CSS.
2. Build `src/lib/api.js` (central `fetch` wrapper with auto token refresh and consistent error normalization).
3. Build `src/lib/validation.js` (client-side validators matching backend rules).
4. Build `src/context/AuthContext.jsx` and responsive `Navbar.jsx` + `ErrorAlert.jsx`.
5. Build `/login` and `/register` pages with inline validation and friendly server error alerts.

### Phase 5: Frontend Blog CRUD UI
1. Build `BlogCard.jsx`, `BlogForm.jsx` (with title character counter and inline validation), and `ConfirmModal.jsx`.
2. Build `/` (paginated feed, search bar, "All Posts / My Posts" toggle).
3. Build `/blogs/[id]` (detail view with author-only Edit/Delete buttons + confirmation modal).
4. Build `/blogs/new` and `/blogs/[id]/edit` (protected routes with ownership handling).
5. Run `npm run build` to verify zero build or lint issues.

### Phase 6: Documentation & End-to-End Verification
1. Write comprehensive `README.md` (setup, `.env.example`, seed credentials, complete API docs, auth explanation, trade-offs, improvements).
2. Run backend and frontend servers locally and verify full end-to-end flows.
