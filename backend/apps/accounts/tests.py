from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AccountsAPITests(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.logout_url = reverse("auth-logout")
        self.me_url = reverse("auth-me")

    def test_register_hashes_password_and_returns_tokens(self):
        response = self.client.post(
            self.register_url,
            {
                "username": "karthick",
                "email": "karthick@example.com",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["user"]["username"], "karthick")
        self.assertIn("access", response.data["tokens"])
        self.assertIn("refresh", response.data["tokens"])

        user = User.objects.get(username="karthick")
        self.assertNotEqual(user.password, "StrongPassword123!")
        self.assertTrue(user.check_password("StrongPassword123!"))

    def test_register_duplicate_username_returns_400_uniform_error(self):
        User.objects.create_user(
            username="karthick", email="k1@example.com", password="StrongPassword123!"
        )
        response = self.client.post(
            self.register_url,
            {
                "username": "karthick",
                "email": "k2@example.com",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "VALIDATION_ERROR")
        self.assertIn("username", response.data["error"]["details"])

    def test_login_and_me_and_logout_blacklist(self):
        User.objects.create_user(
            username="alice", email="alice@example.com", password="Password123!"
        )

        # Invalid password -> 401
        bad_login = self.client.post(
            self.login_url,
            {"username": "alice", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(bad_login.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(bad_login.data["error"]["code"], "UNAUTHORIZED")

        # Valid login -> 200
        good_login = self.client.post(
            self.login_url,
            {"username": "alice", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(good_login.status_code, status.HTTP_200_OK)
        access = good_login.data["tokens"]["access"]
        refresh = good_login.data["tokens"]["refresh"]

        # /me without token -> 401
        unauth_me = self.client.get(self.me_url)
        self.assertEqual(unauth_me.status_code, status.HTTP_401_UNAUTHORIZED)

        # /me with Bearer token -> 200
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        auth_me = self.client.get(self.me_url)
        self.assertEqual(auth_me.status_code, status.HTTP_200_OK)
        self.assertEqual(auth_me.data["user"]["username"], "alice")

        # Logout blacklists refresh token
        logout_res = self.client.post(
            self.logout_url, {"refresh": refresh}, format="json"
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Refresh with blacklisted token fails
        refresh_res = self.client.post(
            reverse("auth-refresh"), {"refresh": refresh}, format="json"
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_401_UNAUTHORIZED)
