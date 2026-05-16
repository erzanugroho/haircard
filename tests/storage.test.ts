/**
 * Smoke tests for lib/storage.
 *
 * Covers:
 *  - generateKey() shape: "<prefix>/<yyyy/mm/dd>/<32hex>.<ext>"
 *  - LocalStorage roundtrip (upload → download → compare buffer)
 *  - LocalStorage.getUrl returns an /api/storage/<key> path
 *
 * These tests only exercise the local fallback. R2 is not tested here
 * because it would require network + real credentials; its request signing
 * is covered implicitly by the admin /api/admin/test endpoint.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

// Stub env + cwd BEFORE importing storage so the factory picks the local impl.
let tmpRoot: string;
const origCwd = process.cwd;

beforeAll(async () => {
  tmpRoot = await mkdtemp(path.join(tmpdir(), "fc-storage-test-"));
  process.cwd = () => tmpRoot;
  delete process.env.R2_BUCKET;
  delete process.env.R2_ENDPOINT;
});

afterAll(async () => {
  process.cwd = origCwd;
  await rm(tmpRoot, { recursive: true, force: true }).catch(() => {});
});

describe("generateKey()", () => {
  it("produces a <prefix>/<yyyy/mm/dd>/<32hex>.<ext> shape", async () => {
    const { generateKey } = await import("@/lib/storage");
    const key = generateKey("uploads", "jpg");
    expect(key).toMatch(/^uploads\/\d{4}\/\d{2}\/\d{2}\/[a-f0-9]{32}\.jpg$/);
  });

  it("generates unique keys on successive calls", async () => {
    const { generateKey } = await import("@/lib/storage");
    const a = generateKey("reports", "pdf");
    const b = generateKey("reports", "pdf");
    expect(a).not.toBe(b);
  });
});

describe("LocalStorage (fallback)", () => {
  it("uploads and downloads a buffer losslessly", async () => {
    const { storage, generateKey } = await import("@/lib/storage");
    const key = generateKey("test", "bin");
    const payload = Buffer.from("hello facecard — selamat pagi ☀️", "utf8");

    await storage.upload(payload, key, "application/octet-stream");
    const out = await storage.download(key);

    expect(out.equals(payload)).toBe(true);
  });

  it("returns /api/storage/<key> as the public URL", async () => {
    const { storage } = await import("@/lib/storage");
    const url = storage.getUrl("reports/2030/01/01/abc.pdf");
    expect(url).toBe("/api/storage/reports/2030/01/01/abc.pdf");
  });
});
