from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/blogs/", include("apps.blogs.urls")),
]

handler404 = "core.exceptions.custom_404_view"
handler500 = "core.exceptions.custom_500_view"
