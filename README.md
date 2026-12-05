# InfiBlog — Full Stack Blog Application

A full-stack Blog Application built with **Next.js (App Router, JavaScript, Tailwind CSS)** on the frontend and **Django + Django REST Framework (Python)** on the backend.

---

## Features

- **User Authentication:** Register, log in, log out (with server-side refresh token blacklisting), and session restoration (`/api/auth/me/`).
- **Secure Password Storage:** Passwords are hashed using Django's built-in **PBKDF2-SHA256** password hashing—never stored in plaintext.
- **Public Reading & Search:** Any visitor can browse paginated blog posts, search by title/content (`?search=`), and read individual blog details.
- **Authenticated Creation:** Only logged-in users can create posts; `author`, `created_at`, and `updated_at` are set exclusively on the server.
- **Server-Enforced Ownership:** Users can edit (`PUT`) and delete (`DELETE`) **only their own** blog posts. Attempts on another user's post return `403 Forbidden` on the API.
- **Consistent Error Handling:** All `400`, `401`, `403`, `404`, and `500` responses share a uniform JSON error envelope, paired with client-side validation and user-friendly UI error banners.
- **Responsive UI:** Clean desktop and mobile layouts with a collapsible mobile navbar and delete confirmation modal.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, JavaScript, Tailwind CSS
- **Backend:** Python, Django 6, Django REST Framework, `djangorestframework-simplejwt`, `django-cors-headers`
- **Database:** SQLite (zero-config local setup; easily configurable to PostgreSQL)

---

## Project Structure

```text
├── backend/
│   ├── config/                 # Django settings, root URLs, WSGI
│   ├── core/                   # Custom uniform JSON exception handler
│   ├── apps/
│   │   ├── accounts/           # Register, login, logout, refresh, /me
│   │   └── blogs/              # Blog model, serializers, permissions, views, seed_data, tests
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/                # App Router pages (/, /login, /register, /blogs/*)
│   │   ├── components/         # Navbar, BlogCard, BlogForm, ConfirmModal, ErrorAlert
│   │   ├── context/            # AuthContext
│   │   └── lib/                # api.js, validation.js, format.js
│   ├── package.json
│   └── .env.example
├── skills/blog-app-blueprint/  # Phased architecture & build guide
└── README.md
```

---

## Setup & Run Instructions

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**

### 1. Backend Setup (Django)

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables (never commit real secrets)
cp .env.example .env

# Run database migrations
python manage.py migrate

# (Optional) Seed sample users and 8 blog posts
python manage.py seed_data

# Start the Django development server (http://127.0.0.1:8000)
python manage.py runserver
```

#### Running Backend Tests

```bash
cd backend
source venv/bin/activate
python manage.py test
```

### 2. Frontend Setup (Next.js)

Open a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local

# Start the Next.js development server (http://localhost:3000)
npm run dev
```

Visit **http://localhost:3000** in your browser.

---

## Seeded Test Credentials

After running `python manage.py seed_data`, you can log in with either demo account:

| Username | Email | Password |
| :--- | :--- | :--- |
| `alice` | `alice@example.com` | `Password123!` |
| `bob` | `bob@example.com` | `Password123!` |

Try logging in as `alice`, opening one of `bob`'s posts (Edit/Delete buttons are hidden), and verifying that even direct API calls to modify `bob`'s post return `403 Forbidden`.

---

## Environment Variables

### `backend/.env.example`

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DJANGO_SECRET_KEY` | Secret key for signing tokens/sessions | Dev fallback |
| `DJANGO_DEBUG` | Enable debug mode (`True` / `False`) | `True` |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts | `localhost,127.0.0.1` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins | `http://localhost:3000,http://127.0.0.1:3000` |
| `ACCESS_TOKEN_LIFETIME_MINUTES` | Access JWT expiry in minutes | `30` |
| `REFRESH_TOKEN_LIFETIME_DAYS` | Refresh JWT expiry in days | `7` |

### `frontend/.env.example`

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL for the Django API | `http://127.0.0.1:8000/api` |

---

## API Documentation

Base URL: `http://127.0.0.1:8000/api`

### Error Response Format

All error responses (`400`, `401`, `403`, `404`, `500`) follow a single predictable structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title must be at least 3 characters long.",
    "details": {
      "title": ["Title must be at least 3 characters long."]
    }
  }
}
```

---

### Authentication Endpoints

#### 1. Register User
- **Method & Path:** `POST /api/auth/register/`
- **Auth Required:** No (Public)
- **Request Body:**
  ```json
  {
    "username": "karthick",
    "email": "karthick@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "user": {
      "id": 3,
      "username": "karthick",
      "email": "karthick@example.com",
      "date_joined": "2026-12-05T06:00:00Z"
    },
    "tokens": {
      "refresh": "<refresh_jwt>",
      "access": "<access_jwt>"
    }
  }
  ```

#### 2. Log In
- **Method & Path:** `POST /api/auth/login/`
- **Auth Required:** No (Public; accepts username or email in `username`)
- **Request Body:**
  ```json
  {
    "username": "alice",
    "password": "Password123!"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "user": {
      "id": 1,
      "username": "alice",
      "email": "alice@example.com",
      "date_joined": "2026-12-05T05:57:00Z"
    },
    "tokens": {
      "refresh": "<refresh_jwt>",
      "access": "<access_jwt>"
    }
  }
  ```
- **Error (`401 Unauthorized`):**
  ```json
  {
    "error": {
      "code": "UNAUTHORIZED",
      "message": "Invalid username or password.",
      "details": {}
    }
  }
  ```

#### 3. Log Out
- **Method & Path:** `POST /api/auth/logout/`
- **Auth Required:** Yes (`Authorization: Bearer <access_jwt>`)
- **Request Body:**
  ```json
  {
    "refresh": "<refresh_jwt>"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "message": "Logged out successfully."
  }
  ```

#### 4. Refresh Access Token
- **Method & Path:** `POST /api/auth/refresh/`
- **Auth Required:** No (requires valid, non-blacklisted refresh token)
- **Request Body:**
  ```json
  {
    "refresh": "<refresh_jwt>"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "access": "<new_access_jwt>"
  }
  ```

#### 5. Get Current User
- **Method & Path:** `GET /api/auth/me/`
- **Auth Required:** Yes (`Authorization: Bearer <access_jwt>`)
- **Response (`200 OK`):**
  ```json
  {
    "user": {
      "id": 1,
      "username": "alice",
      "email": "alice@example.com",
      "date_joined": "2026-12-05T05:57:00Z"
    }
  }
  ```

---

### Blog Endpoints

#### 1. List Blogs
- **Method & Path:** `GET /api/blogs/`
- **Query Params:** `page` (default `1`), `search` (optional keyword), `mine=true` (filters to authenticated user's posts)
- **Auth Required:** No (Public)
- **Response (`200 OK`):**
  ```json
  {
    "count": 8,
    "next": "http://127.0.0.1:8000/api/blogs/?page=2",
    "previous": null,
    "results": [
      {
        "id": 1,
        "title": "Getting Started with Django REST Framework",
        "content": "Django REST Framework makes building clean...",
        "author": {
          "id": 1,
          "username": "alice"
        },
        "created_at": "2026-12-05T05:57:00Z",
        "updated_at": "2026-12-05T05:57:00Z"
      }
    ]
  }
  ```

#### 2. Create Blog
- **Method & Path:** `POST /api/blogs/`
- **Auth Required:** Yes (`Authorization: Bearer <access_jwt>`)
- **Request Body:**
  ```json
  {
    "title": "My First Blog Post",
    "content": "This is the body of my first blog post."
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "id": 9,
    "title": "My First Blog Post",
    "content": "This is the body of my first blog post.",
    "author": {
      "id": 1,
      "username": "alice"
    },
    "created_at": "2026-12-05T06:05:00Z",
    "updated_at": "2026-12-05T06:05:00Z"
  }
  ```

#### 3. Get Single Blog
- **Method & Path:** `GET /api/blogs/<id>/`
- **Auth Required:** No (Public)
- **Response (`200 OK`):** Returns the single blog object.
- **Error (`404 Not Found`):**
  ```json
  {
    "error": {
      "code": "NOT_FOUND",
      "message": "No Blog matches the given query.",
      "details": {}
    }
  }
  ```

#### 4. Update Blog
- **Method & Path:** `PUT /api/blogs/<id>/`
- **Auth Required:** Yes (`Authorization: Bearer <access_jwt>`, must be the blog's author)
- **Request Body:**
  ```json
  {
    "title": "Updated Blog Title",
    "content": "Updated blog post content goes here."
  }
  ```
- **Response (`200 OK`):** Returns the updated blog object with a new `updated_at` timestamp.
- **Error (`403 Forbidden` when authenticated user is not the author):**
  ```json
  {
    "error": {
      "code": "FORBIDDEN",
      "message": "You do not have permission to perform this action.",
      "details": {}
    }
  }
  ```

#### 5. Delete Blog
- **Method & Path:** `DELETE /api/blogs/<id>/`
- **Auth Required:** Yes (`Authorization: Bearer <access_jwt>`, must be the blog's author)
- **Response:** `204 No Content`

---

## Key Design Decisions & Trade-Offs

1. **Token-Based Auth (JWT + Server-Side Blacklist):**
   - **Choice:** `djangorestframework-simplejwt` issuing a short-lived access token (30 min) and a refresh token (7 days), with refresh token blacklisting on logout (`rest_framework_simplejwt.token_blacklist`).
   - **Why:** Decouples the Next.js frontend cleanly from the Django API without cross-origin CSRF cookie friction, works seamlessly for both browser clients and API tools (`curl`/Postman), and allows immediate server-side revocation of refresh tokens on logout.
   - **Trade-off:** Storing JWTs in `localStorage` is straightforward and easy to inspect, but carries XSS exposure if third-party scripts were injected. In a production deployment, I would move token storage into `HttpOnly`, `Secure`, `SameSite=Lax` cookies via a Next.js BFF route handler.
2. **Server-Side Ownership Enforcement:**
   - `IsAuthorOrReadOnly` in `backend/apps/blogs/permissions.py` enforces `obj.author == request.user` on `PUT`/`PATCH`/`DELETE`, and `perform_create()` forces `author=request.user`. Even if someone bypasses the UI, the API enforces `401` and `403`.
3. **Uniform Error Envelope (`core/exceptions.py`):**
   - A custom DRF exception handler + JSON `404`/`500` views guarantee every error returns `{ "error": { "code", "message", "details" } }`, simplifying client error handling.
4. **SQLite Database:**
   - Chosen so evaluators can clone and run migrations in seconds without running a separate database server. Because all queries use Django ORM, migrating to PostgreSQL only requires updating `DATABASES` in `settings.py`.
5. **Frontend in JavaScript:**
   - Implemented in clean, modular JavaScript (`.js`/`.jsx`) for readability and rapid iteration; adopting TypeScript (`tsconfig.json`) would be a natural improvement for stricter compile-time guarantees in larger teams.

### What I Would Improve With More Time

- Move JWTs into `HttpOnly` cookies via Next.js Route Handlers to eliminate token access from `window.localStorage`.
- Add rate limiting (`DRF AnonRateThrottle` / `UserRateThrottle`) on login and registration endpoints.
- Add rich Markdown preview/editing and image uploads (S3/Cloudinary) for blog posts.
- Add Playwright or Cypress end-to-end tests alongside the existing Django `APITestCase` suite.
