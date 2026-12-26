import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const token = "test-token-secret-which-is-long-enough";
const origin = "https://site.example";

function makeEnv({ failReads = false } = {}) {
  return {
    API_TOKEN: token,
    ALLOWED_ORIGINS: origin,
    APP_ENV: "test",
    DB: {
      prepare(sql) {
        if (sql === "SELECT 1 AS ok") {
          return { first: async () => ({ ok: 1 }) };
        }
        if (sql.startsWith("SELECT study_id,name")) {
          return {
            all: async () => {
              if (failReads) throw new Error("private database connection detail");
              return { results: [] };
            }
          };
        }
        throw new Error("Unexpected SQL in test fixture.");
      }
    }
  };
}

test("allows a narrowly-scoped CORS preflight", async () => {
  const response = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin,
      "access-control-request-method": "POST",
      "access-control-request-headers": "content-type, authorization"
    }
  }), makeEnv());
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  assert.match(response.headers.get("x-request-id") || "", /^[0-9a-f-]{36}$/i);
});

test("rejects a disallowed origin during preflight", async () => {
  const response = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin: "https://attacker.example",
      "access-control-request-method": "POST"
    }
  }), makeEnv());
  assert.equal(response.status, 403);
});

test("rejects unapproved methods and headers during preflight", async () => {
  const methodResponse = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: { origin, "access-control-request-method": "DELETE" }
  }), makeEnv());
  assert.equal(methodResponse.status, 403);

  const headerResponse = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin,
      "access-control-request-method": "POST",
      "access-control-request-headers": "x-unapproved-header"
    }
  }), makeEnv());
  assert.equal(headerResponse.status, 403);
});

test("health endpoint checks D1 and returns hardened response headers", async () => {
  const response = await worker.fetch(new Request("https://api.example/health"), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
});

test("protects API routes with bearer authentication", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    headers: { origin }
  }), makeEnv());
  assert.equal(response.status, 401);
  assert.match(response.headers.get("x-request-id") || "", /^[0-9a-f-]{36}$/i);
});

test("rejects malformed JSON without exposing parser details", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    method: "POST",
    headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{invalid"
  }), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, "Invalid request.");
  assert.equal("detail" in body, false);
});

test("enforces the body limit even when Content-Length is absent", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(" ".repeat(256_001)));
      controller.close();
    }
  });
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    method: "POST",
    headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: stream,
    duplex: "half"
  }), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 413);
  assert.equal(body.error, "Invalid request.");
});

test("returns a generic 500 response and does not leak database errors", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    headers: { origin, authorization: `Bearer ${token}` }
  }), makeEnv({ failReads: true }));
  const body = await response.json();
  assert.equal(response.status, 500);
  assert.equal(body.error, "Internal server error.");
  assert.equal(JSON.stringify(body).includes("private database connection detail"), false);
});
