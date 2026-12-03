import assert from "node:assert/strict";
import test from "node:test";
import { register } from "../controllers/AuthController.js";
import { requireAdmin, requireAuthenticated } from "../middleware/auth.js";

test("admin middleware allows only the admin role", () => {
  let nextCalled = false;
  const response = {
    status() {
      return this;
    },
    json() {
      return this;
    },
  };

  requireAdmin({ authUser: { user_type_id: 3 } }, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

test("admin middleware rejects non-admin roles", () => {
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  requireAdmin({ authUser: { user_type_id: 2 } }, response, () => {
    nextCalled = true;
  });

  assert.equal(statusCode, 403);
  assert.equal(responseBody.error, "Admin access required");
  assert.equal(nextCalled, false);
});

test("authenticated routes reject requests without a bearer token", async () => {
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  await requireAuthenticated({ get: () => "" }, response, () => {
    nextCalled = true;
  });

  assert.equal(statusCode, 401);
  assert.equal(responseBody.error, "Authentication required");
  assert.equal(nextCalled, false);
});

test("public registration rejects admin accounts", async () => {
  let statusCode;
  let responseBody;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  await register({ body: { password: "password123", user_type_id: 3 } }, response);

  assert.equal(statusCode, 400);
  assert.match(responseBody.error, /limited to clients and artists/i);
});
