import re

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    """Public user representation (never includes password)."""

    class Meta:
        model = User
        fields = ("id", "username", "email", "date_joined")
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=30)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_username(self, value):
        cleaned = value.strip()
        if not re.match(r"^[a-zA-Z0-9_.-]+$", cleaned):
            raise serializers.ValidationError(
                "Username may only contain letters, numbers, underscores, dots, and hyphens."
            )
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError("This username is already taken.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return cleaned

    def validate_password(self, value):
        # Run Django's built-in password strength validators
        validate_password(value)
        return value

    def create(self, validated_data):
        # create_user automatically hashes the password using PBKDF2-SHA256
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()
