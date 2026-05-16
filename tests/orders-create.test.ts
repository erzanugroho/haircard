/**
 * Smoke tests for POST /api/orders/create.
 *
 * Focuses on input validation & happy-path wiring (no real DB, storage, or
 * Xendit call). What we assert:
 *  1. 400 on missing full_name / email / package_name
 *  2. 400 on malformed email
 *  3. 400 on unknown package_name (only "premium" is valid)
 *  4. 400 when no selfie / wrong mime / oversized (>10MB)
 *  5. On success:
 *      - user.upsert is called with the submitted email
 *      - an order is created with status=CREATED and an xenditExternalId of shape FC-<digits>-<hex>
 *      - selfie is uploaded via storage
 *      - Xendit is called; order is updated with invoice id and status=PAYMENT_PENDING
 *      - response returns { checkout_url, order_id }
 *
 * Note: the handler also calls rateLimit() in-process; the limit (10/min) is
 * high enough not to trip during this test.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mocks (must register BEFORE importing the handler) ──────────────────────
type FakeUser = { id: string; email: string; fullName: string };
type FakeOrder = {
  id: string;
  userId: string;
  status: string;
  xenditExternalId: string;
  xenditInvoiceId?: string;
  statusToken?: string;
};

const db = {
  users: [] as FakeUser[],
  orders: [] as FakeOrder[],
  uploads: [] as { orderId: string; imageUrl: string; mimeType: string }[],
};

const storageUploads: { buffer: Buffer; key: string; contentType: string }[] = [];

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      upsert: vi.fn(async ({ where, update, create }: { where: { email: string }; update: Partial<FakeUser>; create: Omit<FakeUser, "id"> }) => {
        let u = db.users.find((x) => x.email === where.email);
        if (u) Object.assign(u, update);
        else {
          u = { id: `user_${db.users.length + 1}`, ...create };
          db.users.push(u);
        }
        return u;
      }),
    },
    order: {
      create: vi.fn(async ({ data }: { data: Omit<FakeOrder, "id"> }) => {
        const o: FakeOrder = { id: `order_${db.orders.length + 1}`, ...data };
        db.orders.push(o);
        return o;
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<FakeOrder> }) => {
        const o = db.orders.find((x) => x.id === where.id);
        if (o) Object.assign(o, data);
        return o;
      }),
    },
    upload: {
      create: vi.fn(async ({ data }: { data: { orderId: string; imageUrl: string; mimeType: string } }) => {
        db.uploads.push(data);
        return data;
      }),
    },
  },
}));

vi.mock("@/lib/storage", () => ({
  storage: {
    upload: vi.fn(async (buffer: Buffer, key: string, contentType: string) => {
      storageUploads.push({ buffer, key, contentType });
      return key;
    }),
    getUrl: (key: string) => `/api/storage/${key}`,
  },
  generateKey: (prefix: string, ext: string) => `${prefix}/2030/01/01/fake.${ext}`,
}));

// ── Env needed by the handler ───────────────────────────────────────────────
process.env.XENDIT_SECRET_KEY = "test-xendit-key";
process.env.APP_BASE_URL = "https://example.test";

import { POST } from "@/app/api/orders/create/route";
import { NextRequest } from "next/server";

// Build a multipart/form-data POST NextRequest.
function formPost(fields: Record<string, string | Blob | File>): NextRequest {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v instanceof Blob || v instanceof File) form.append(k, v);
    else form.append(k, v);
  }
  return new NextRequest("http://localhost/api/orders/create", {
    method: "POST",
    body: form,
    headers: new Headers({ "x-forwarded-for": "127.0.0.1" }),
  });
}

function makeImage(size = 128, mime = "image/jpeg"): File {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i++) bytes[i] = i & 0xff;
  return new File([bytes], "selfie.jpg", { type: mime });
}

describe("POST /api/orders/create — validation", () => {
  beforeEach(() => {
    db.users = [];
    db.orders = [];
    db.uploads = [];
    storageUploads.length = 0;
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("returns 400 when required text fields are missing", async () => {
    const res = await POST(formPost({ selfie: makeImage() }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for a malformed email", async () => {
    const res = await POST(formPost({
      full_name: "Ayu",
      email: "not-an-email",
      package_name: "premium",
      selfie: makeImage(),
    }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/email/i);
  });

  it("returns 400 for an unknown package", async () => {
    const res = await POST(formPost({
      full_name: "Ayu",
      email: "ayu@example.com",
      package_name: "basic", // not in PACKAGES
      selfie: makeImage(),
    }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/package/i);
  });

  it("returns 400 when the selfie is not an image mime", async () => {
    const notAnImage = new File([new Uint8Array(32)], "doc.pdf", { type: "application/pdf" });
    const res = await POST(formPost({
      full_name: "Ayu",
      email: "ayu@example.com",
      package_name: "premium",
      selfie: notAnImage,
    }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when the selfie exceeds 10MB", async () => {
    const huge = new File([new Uint8Array(11 * 1024 * 1024)], "big.jpg", { type: "image/jpeg" });
    const res = await POST(formPost({
      full_name: "Ayu",
      email: "ayu@example.com",
      package_name: "premium",
      selfie: huge,
    }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/10MB|large/i);
  });
});

describe("POST /api/orders/create — happy path", () => {
  beforeEach(() => {
    db.users = [];
    db.orders = [];
    db.uploads = [];
    storageUploads.length = 0;
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("creates order, uploads selfie, calls Xendit, and returns checkout_url", async () => {
    // Stub global.fetch for the Xendit API call.
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ id: "xnd_inv_123", invoice_url: "https://checkout.xendit.test/xnd_inv_123" }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const res = await POST(formPost({
      full_name: "Ayu Lestari",
      email: "ayu@example.com",
      package_name: "premium",
      quiz_answers: JSON.stringify({ gender: "cewek", hijab: "hijab" }),
      selfie: makeImage(200),
    }));

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.checkout_url).toBe("https://checkout.xendit.test/xnd_inv_123");
    expect(body.data.order_id).toBe("order_1");
    expect(body.data.status).toBe("PAYMENT_PENDING");

    // One user upserted by email.
    expect(db.users).toHaveLength(1);
    expect(db.users[0].email).toBe("ayu@example.com");

    // One order with expected external_id shape + status transition.
    expect(db.orders).toHaveLength(1);
    expect(db.orders[0].xenditExternalId).toMatch(/^FC-\d+-[a-f0-9]{8}$/);
    expect(db.orders[0].status).toBe("PAYMENT_PENDING");
    expect(db.orders[0].xenditInvoiceId).toBe("xnd_inv_123");

    // Selfie uploaded to storage and Upload row created.
    expect(storageUploads).toHaveLength(1);
    expect(storageUploads[0].contentType).toBe("image/jpeg");
    expect(db.uploads).toHaveLength(1);

    // Xendit called once, with Basic auth + success/failure redirects.
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.xendit.co/v2/invoices");
    expect(String(init.method).toUpperCase()).toBe("POST");
    const authHeader = new Headers(init.headers as HeadersInit).get("authorization");
    expect(authHeader).toMatch(/^Basic /);
    const payload = JSON.parse(init.body as string);
    expect(payload.amount).toBe(100);
    expect(payload.currency).toBe("IDR");
    expect(payload.success_redirect_url).toMatch(/^https:\/\/example\.test\/thank-you\?order=order_1&status=[a-f0-9]{48}$/);
  });

  it("returns 502 when Xendit rejects the invoice creation", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Invalid API key", { status: 401 }),
    );

    const res = await POST(formPost({
      full_name: "Budi",
      email: "budi@example.com",
      package_name: "premium",
      selfie: makeImage(),
    }));

    expect(res.status).toBe(502);
    // Order row already exists, but xenditInvoiceId was never set and status
    // was not flipped to PAYMENT_PENDING.
    expect(db.orders).toHaveLength(1);
    expect(db.orders[0].status).toBe("CREATED");
    expect(db.orders[0].xenditInvoiceId).toBeUndefined();
  });
});
