from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.blogs.models import Blog

User = get_user_model()

SEED_USERS = [
    {"username": "alice", "email": "alice@example.com", "password": "Password123!"},
    {"username": "bob", "email": "bob@example.com", "password": "Password123!"},
]

SEED_BLOGS = [
    {
        "author": "alice",
        "title": "Getting Started with Django REST Framework",
        "content": (
            "Django REST Framework makes building clean, well-structured APIs remarkably fast.\n\n"
            "By separating models, serializers, permissions, and views, each layer has a single clear responsibility. "
            "Serializers handle input validation and JSON shaping, while custom permission classes enforce business "
            "rules like owner-only editing directly on the server."
        ),
    },
    {
        "author": "bob",
        "title": "Why Server-Side Authorization Matters in Web Apps",
        "content": (
            "Hiding an Edit or Delete button in the frontend UI improves usability, but it is never a security boundary.\n\n"
            "Any visitor can inspect network requests or send a direct PUT/DELETE call with curl or Postman. "
            "That is why every protected endpoint must verify both authentication (401) and resource ownership (403) on the server."
        ),
    },
    {
        "author": "alice",
        "title": "Structuring a Next.js App Router Frontend",
        "content": (
            "The Next.js App Router encourages organizing routes cleanly around folders while sharing UI building blocks.\n\n"
            "Keeping a centralized API helper in src/lib/api.js ensures consistent error handling, automatic token attachment, "
            "and easy maintenance if endpoints evolve."
        ),
    },
    {
        "author": "bob",
        "title": "Understanding JWT Authentication and Refresh Tokens",
        "content": (
            "JSON Web Tokens allow stateless verification of user identity on every API request.\n\n"
            "Using short-lived access tokens paired with longer-lived refresh tokens limits exposure if an access token leaks, "
            "and blacklisting refresh tokens on logout ensures signed-out sessions cannot obtain new access tokens."
        ),
    },
    {
        "author": "alice",
        "title": "Designing Consistent REST API Error Responses",
        "content": (
            "When every error endpoint returns the same predictable JSON envelope, frontend error handling becomes effortless.\n\n"
            "Instead of guessing whether an error uses 'detail', 'message', or field keys, a custom DRF exception handler "
            "normalizes 400, 401, 403, 404, and 500 responses into a single format."
        ),
    },
    {
        "author": "bob",
        "title": "Validating User Input on Both Client and Server",
        "content": (
            "Client-side validation gives instant feedback without a network round-trip, creating a snappy user experience.\n\n"
            "Server-side validation acts as the final source of truth, protecting the database from malformed or malicious payloads "
            "sent outside the browser."
        ),
    },
    {
        "author": "alice",
        "title": "Clean Commit History and Readable Documentation",
        "content": (
            "Code is read far more often than it is written.\n\n"
            "Breaking work into small, logical commits and documenting setup steps, environment variables, and API contracts "
            "helps teammates and reviewers understand the system in minutes."
        ),
    },
    {
        "author": "bob",
        "title": "From SQLite to PostgreSQL: Smooth Database Transitions",
        "content": (
            "SQLite is an ideal starting point for local development and technical assessments because it requires zero setup.\n\n"
            "Thanks to Django's ORM and migrations, switching to PostgreSQL in production only requires updating database configuration "
            "via environment variables."
        ),
    },
]


class Command(BaseCommand):
    help = "Seed the database with sample users and blog posts (idempotent)."

    def handle(self, *args, **options):
        users_by_name = {}
        for user_data in SEED_USERS:
            user, created = User.objects.get_or_create(
                username=user_data["username"],
                defaults={"email": user_data["email"]},
            )
            if created:
                user.set_password(user_data["password"])
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created user: {user.username}"))
            else:
                self.stdout.write(f"User already exists: {user.username}")
            users_by_name[user.username] = user

        created_blogs = 0
        for blog_data in SEED_BLOGS:
            author = users_by_name[blog_data["author"]]
            _, created = Blog.objects.get_or_create(
                title=blog_data["title"],
                author=author,
                defaults={"content": blog_data["content"]},
            )
            if created:
                created_blogs += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete! Created {created_blogs} new blog post(s)."
            )
        )
