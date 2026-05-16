/**
 * Smoke tests for lib/rate-limit.
 *
 * These tests exercise the pure rate-limiting behavior:
 *  - first requests from a new IP pass through (returns null)
 *  - exceeding `limit` within `windowMs` returns a 429 NextResponse with Retry-After
 *  - the counter is scoped per (ip, path) pair
 *  - once the window elapses, the counter resets
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

function makeReq(ip: string, pathname: string): NextRequest {
  const url = `http://localhost${pathname}`;
  return new NextRequest(new Request(url), {
    headers: new Headers({ "x-forwarded-for": ip }),
  });
}

describe("rateLimit()", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows requests under the limit", () => {
    const check = rateLimit({ limit: 3, windowMs: 60_000 });
    const req = makeReq("1.2.3.4", "/api/test-a");

    for (let i = 0; i < 3; i++) {
      expect(check(req)).toBeNull();
    }
  });

  it("blocks the (limit+1)-th request with 429 + Retry-After header", async () => {
    const check = rateLimit({ limit: 2, windowMs: 60_000 });
    const req = makeReq("1.2.3.5", "/api/test-b");

    expect(check(req)).toBeNull();
    expect(check(req)).toBeNull();

    const res = check(req);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(429);
    expect(res!.headers.get("Retry-After")).toBeTruthy();

    const body = await res!.json();
    expect(body.error).toMatch(/Too many requests/i);
  });

  it("scopes counters per (ip, path)", () => {
    const check = rateLimit({ limit: 1, windowMs: 60_000 });

    // Same IP, different paths — counters are independent.
    expect(check(makeReq("9.9.9.9", "/api/a"))).toBeNull();
    expect(check(makeReq("9.9.9.9", "/api/b"))).toBeNull();

    // Different IP, same path — also independent.
    expect(check(makeReq("8.8.8.8", "/api/a"))).toBeNull();

    // Each has now reached its limit; next request on any of them must 429.
    expect(check(makeReq("9.9.9.9", "/api/a"))?.status).toBe(429);
    expect(check(makeReq("9.9.9.9", "/api/b"))?.status).toBe(429);
    expect(check(makeReq("8.8.8.8", "/api/a"))?.status).toBe(429);
  });

  it("resets the counter after the window elapses", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T00:00:00Z"));

    const check = rateLimit({ limit: 1, windowMs: 1_000 });
    const req = makeReq("7.7.7.7", "/api/window");

    expect(check(req)).toBeNull();
    expect(check(req)?.status).toBe(429);

    // Advance past the window.
    vi.setSystemTime(new Date("2030-01-01T00:00:02Z"));
    expect(check(req)).toBeNull();
  });

  it("falls back to 'unknown' IP when no proxy headers are present", () => {
    const check = rateLimit({ limit: 1, windowMs: 60_000 });
    const noHeaders = new NextRequest(new Request("http://localhost/api/x"));

    expect(check(noHeaders)).toBeNull();
    expect(check(noHeaders)?.status).toBe(429);
  });
});
