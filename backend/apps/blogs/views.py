from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .models import Blog
from .permissions import IsAuthorOrReadOnly
from .serializers import BlogSerializer


class BlogListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/blogs/ -> Public paginated list (supports ?search= and ?mine=true)
    POST /api/blogs/ -> Authenticated users create a blog; author set by server
    """

    serializer_class = BlogSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Blog.objects.select_related("author").all()

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(content__icontains=search)
            )

        mine = self.request.query_params.get("mine", "").lower()
        if mine in ("true", "1", "yes"):
            if self.request.user.is_authenticated:
                queryset = queryset.filter(author=self.request.user)
            else:
                queryset = queryset.none()

        return queryset

    def perform_create(self, serializer):
        # Author is always derived from the authenticated user, never user input
        serializer.save(author=self.request.user)


class BlogDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/blogs/<id>/ -> Public blog details
    PUT    /api/blogs/<id>/ -> Author-only full update
    PATCH  /api/blogs/<id>/ -> Author-only partial update
    DELETE /api/blogs/<id>/ -> Author-only delete
    """

    queryset = Blog.objects.select_related("author").all()
    serializer_class = BlogSerializer
    permission_classes = [IsAuthorOrReadOnly]
