export function validateRegister({ username, email, password, confirmPassword }) {
  const errors = {};
  const trimmedUsername = (username || "").trim();
  const trimmedEmail = (email || "").trim();

  if (!trimmedUsername) {
    errors.username = "Username is required.";
  } else if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
    errors.username = "Username must be between 3 and 30 characters.";
  } else if (!/^[a-zA-Z0-9_.-]+$/.test(trimmedUsername)) {
    errors.username =
      "Username may only contain letters, numbers, underscores, dots, and hyphens.";
  }

  if (!trimmedEmail) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateLogin({ username, password }) {
  const errors = {};
  if (!(username || "").trim()) {
    errors.username = "Username or email is required.";
  }
  if (!password) {
    errors.password = "Password is required.";
  }
  return errors;
}

export function validateBlog({ title, content }) {
  const errors = {};
  const trimmedTitle = (title || "").trim();
  const trimmedContent = (content || "").trim();

  if (!trimmedTitle) {
    errors.title = "Title is required.";
  } else if (trimmedTitle.length < 3) {
    errors.title = "Title must be at least 3 characters long.";
  } else if (trimmedTitle.length > 200) {
    errors.title = "Title cannot exceed 200 characters.";
  }

  if (!trimmedContent) {
    errors.content = "Content is required.";
  } else if (trimmedContent.length < 10) {
    errors.content = "Content must be at least 10 characters long.";
  }

  return errors;
}

/**
 * Convert DRF error details ({ field: ["msg"] }) into flat { field: "msg" }
 * for easy rendering under form inputs.
 */
export function extractFieldErrors(error) {
  const mapped = {};
  if (!error?.details || typeof error.details !== "object") {
    return mapped;
  }
  for (const [key, value] of Object.entries(error.details)) {
    if (Array.isArray(value) && value.length > 0) {
      mapped[key] = String(value[0]);
    } else if (typeof value === "string") {
      mapped[key] = value;
    }
  }
  return mapped;
}
