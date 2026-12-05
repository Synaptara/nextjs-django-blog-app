from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Blog

User = get_user_model()


class BlogAuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username")
        read_only_fields = fields


class BlogSerializer(serializers.ModelSerializer):
    author = BlogAuthorSerializer(read_only=True)
    title = serializers.CharField(
        min_length=3,
        max_length=200,
        error_messages={
            "blank": "Title is required.",
            "required": "Title is required.",
            "min_length": "Title must be at least 3 characters long.",
            "max_length": "Title cannot exceed 200 characters.",
        },
    )
    content = serializers.CharField(
        min_length=10,
        error_messages={
            "blank": "Content is required.",
            "required": "Content is required.",
            "min_length": "Content must be at least 10 characters long.",
        },
    )

    class Meta:
        model = Blog
        fields = ("id", "title", "content", "author", "created_at", "updated_at")
        read_only_fields = ("id", "author", "created_at", "updated_at")

    def validate_title(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError(
                "Title must be at least 3 characters long."
            )
        if len(cleaned) > 200:
            raise serializers.ValidationError("Title cannot exceed 200 characters.")
        return cleaned

    def validate_content(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError(
                "Content must be at least 10 characters long."
            )
        return cleaned
