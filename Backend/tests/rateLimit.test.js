import assert from "node:assert/strict";
import test from "node:test";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";

const createResponse = () => ({
  headers: {},
  statusCode: 200,
  body: null,
  setHeader(name, value) {
    this.headers[name] = value;
  },
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("rate limiter allows requests up to the configured maximum", () => {
  const limit = createRateLimiter({
    keyPrefix: "test-allow",
    windowMs: 60_000,
    max: 2,
    message: "Too many requests",
  });
  const req = { ip: "192.0.2.10", socket: { remoteAddress: "192.0.2.10" } };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    let passed = false;
    limit(req, createResponse(), () => { passed = true; });
    assert.equal(passed, true);
  }
});

test("rate limiter returns 429 with retry information after the maximum", () => {
  const limit = createRateLimiter({
    keyPrefix: "test-block",
    windowMs: 60_000,
    max: 1,
    message: "Too many requests",
  });
  const req = { ip: "192.0.2.11", socket: { remoteAddress: "192.0.2.11" } };
  limit(req, createResponse(), () => {});

  const res = createResponse();
  let passed = false;
  limit(req, res, () => { passed = true; });

  assert.equal(passed, false);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.message, "Too many requests");
  assert.ok(Number(res.headers["Retry-After"]) > 0);
});
