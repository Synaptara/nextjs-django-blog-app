from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.blogs.models import Blog


class BlogAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(
            username="alice", email="alice@example.com", password="Password123!"
        )
        self.bob = User.objects.create_user(
            username="bob", email="bob@example.com", password="Password123!"
        )
        self.alice_blog = Blog.objects.create(
            title="Alice First Post",
            content="This is Alice's detailed blog post content.",
            author=self.alice,
        )
        self.list_url = reverse("blog-list-create")
        self.detail_url = reverse("blog-detail", kwargs={"pk": self.alice_blog.pk})

    def test_public_can_list_and_retrieve_blog(self):
        list_res = self.client.get(self.list_url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 1)

        detail_res = self.client.get(self.detail_url)
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data["title"], "Alice First Post")
        self.assertEqual(detail_res.data["author"]["username"], "alice")

    def test_nonexistent_blog_returns_404_uniform_error(self):
        res = self.client.get(reverse("blog-detail", kwargs={"pk": 99999}))
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(res.data["error"]["code"], "NOT_FOUND")

    def test_unauthenticated_user_cannot_create_edit_or_delete(self):
        create_res = self.client.post(
            self.list_url,
            {"title": "Valid Title", "content": "Valid long blog content."},
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_401_UNAUTHORIZED)

        edit_res = self.client.put(
            self.detail_url,
            {"title": "Hacked Title", "content": "Hacked blog content."},
            format="json",
        )
        self.assertEqual(edit_res.status_code, status.HTTP_401_UNAUTHORIZED)

        del_res = self.client.delete(self.detail_url)
        self.assertEqual(del_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_sets_author_from_authenticated_user_and_validates(self):
        self.client.force_authenticate(user=self.bob)

        # Validation: title too long (>200) -> 400
        bad_res = self.client.post(
            self.list_url,
            {"title": "A" * 201, "content": "Valid blog content here."},
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(bad_res.data["error"]["code"], "VALIDATION_ERROR")

        # Attempt to spoof author -> server ignores and assigns Bob
        good_res = self.client.post(
            self.list_url,
            {
                "title": "Bob New Blog",
                "content": "Bob wrote this valid blog post content.",
                "author": self.alice.id,
            },
            format="json",
        )
        self.assertEqual(good_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(good_res.data["author"]["username"], "bob")
        self.assertIsNotNone(good_res.data["created_at"])
        self.assertIsNotNone(good_res.data["updated_at"])

    def test_only_author_can_edit_or_delete_blog(self):
        # Bob tries to edit Alice's blog -> 403 Forbidden
        self.client.force_authenticate(user=self.bob)
        forbidden_edit = self.client.put(
            self.detail_url,
            {"title": "Bob Hijack", "content": "Trying to edit Alice's post."},
            format="json",
        )
        self.assertEqual(forbidden_edit.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(forbidden_edit.data["error"]["code"], "FORBIDDEN")

        forbidden_delete = self.client.delete(self.detail_url)
        self.assertEqual(forbidden_delete.status_code, status.HTTP_403_FORBIDDEN)

        # Alice edits her own blog -> 200 OK
        self.client.force_authenticate(user=self.alice)
        allowed_edit = self.client.put(
            self.detail_url,
            {"title": "Alice Updated Post", "content": "Updated content by Alice."},
            format="json",
        )
        self.assertEqual(allowed_edit.status_code, status.HTTP_200_OK)
        self.assertEqual(allowed_edit.data["title"], "Alice Updated Post")

        # Alice deletes her own blog -> 204 No Content
        allowed_delete = self.client.delete(self.detail_url)
        self.assertEqual(allowed_delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Blog.objects.filter(pk=self.alice_blog.pk).exists())

    def test_search_and_mine_filters(self):
        Blog.objects.create(
            title="Bob Django Tips",
            content="Some tips about Django ORM and queries.",
            author=self.bob,
        )
        search_res = self.client.get(f"{self.list_url}?search=Django")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(search_res.data["count"], 1)
        self.assertEqual(search_res.data["results"][0]["title"], "Bob Django Tips")

        self.client.force_authenticate(user=self.alice)
        mine_res = self.client.get(f"{self.list_url}?mine=true")
        self.assertEqual(mine_res.status_code, status.HTTP_200_OK)
        self.assertEqual(mine_res.data["count"], 1)
        self.assertEqual(mine_res.data["results"][0]["author"]["username"], "alice")
