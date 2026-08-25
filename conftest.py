"""
Pytest configuration.

Pins the test environment to the local SQLite fallback so that a production
DATABASE_URL configured in backend/.env (for deployment) can never be reached
by the test suite, and so every test module sees an identical environment
regardless of collection order. load_dotenv() does not override variables that
are already present in os.environ, so setting an empty value here wins over
backend/.env.
"""

import os

# Force database.py onto its local SQLite fallback for all tests.
os.environ["DATABASE_URL"] = ""

# Ensure the auth service does not trip its production-safety guard while
# tests run without a real JWT secret configured.
os.environ.pop("JWT_SECRET_KEY", None)
