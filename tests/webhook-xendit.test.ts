/**
 * Smoke tests for POST /api/webhooks/xendit.
 *
 * Validates the security-critical invariants of the webhook handler:
 *  1. Rejects requests whose `x-callback-token` does not match the env token (401).
 *  2. Rejects PAID events whose external_id does not match any order (404).
 *  3. Idempotent: re-posting the same payload returns `{ duplicate: true }`
 *     and does NOT enqueue a second BullMQ job.
 *  4. On a valid first-time PAID webhook, the order transitions to PAID
 *     and exactly one job is enqueued on the report-processing queue.
 *  5. Non-PAID events (e.g. PENDING) are acknowledged but do not enqueue a job.
 *
 * We mock `@/lib/prisma` and `@/lib/queue` so no real DB or Redis is needed.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock env BEFORE importing the route ─────────────────────────────────────
process.env.XENDIT_WEBHOOK_TOKEN = "test-callback-token";
process.env.APP_BASE_URL = "https://example.test";

// ── In-memory fakes for Prisma + queue ──────────────────────────────────────
type FakeOrder = {
  id: string;
  xenditExternalId: string;
  status: string;
  statusToken: string;
  amount: number;
  currency: string;
  user: { fullName: string; email: string };
};
const db = {
  webhookLogs: [] as { payloadHash: string }[],
  orders: [] as FakeOrder[],
  webhookLogCreated: [] as unknown[],
};
const queueAdds: { name: string; data: unknown }[] = [];
const paymentEmails: unknown[] = [];

vi.mock("@/lib/prisma", () => ({
  prisma: {
    webhookLog: {
      findFirst: vi.fn(async ({ where }: { where: { payloadHash: string } }) =>
        db.webhookLogs.find((w) => w.payloadHash === where.payloadHash) ?? null,
      ),
      create: vi.fn(async ({ data }: { data: { payloadHash: string } }) => {
        db.webhookLogs.push({ payloadHash: data.payloadHash });
        db.webhookLogCreated.push(data);
        return data;
      }),
    },
    order: {
      findUnique: vi.fn(async ({ where }: { where: { xenditExternalId: string } }) =>
        db.orders.find((o) => o.xenditExternalId === where.xenditExternalId) ?? null,
      ),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<FakeOrder> }) => {
        const o = db.orders.find((x) => x.id === where.id);
        if (o) Object.assign(o, data);
        return o;
      }),
    },
  },
}));

vi.mock("@/lib/queue", () => ({
  reportQueue: {
    add: vi.fn(async (name: string, data: unknown) => {
      queueAdds.push({ name, data });
      return { id: `mock-${queueAdds.length}` };
    }),
  },
}));

vi.mock("@/lib/email", () => ({
  sendPaymentReceivedEmail: vi.fn(async (params: unknown) => {
    paymentEmails.push(params);
    return { id: `email-${paymentEmails.length}` };
  }),
}));

import { POST } from "@/app/api/webhooks/xendit/route";
import { NextRequest } from "next/server";

function post(body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  return POST(
    new NextRequest("http://localhost/api/webhooks/xendit", {
      method: "POST",
      headers: new Headers({ "content-type": "application/json", ...headers }),
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/webhooks/xendit", () => {
  beforeEach(() => {
    db.webhookLogs = [];
    db.orders = [
      {
        id: "order_1",
        xenditExternalId: "FC-EXT-1",
        status: "PAYMENT_PENDING",
        statusToken: "status-token-1",
        amount: 100,
        currency: "IDR",
        user: { fullName: "Test User", email: "test@example.com" },
      },
    ];
    db.webhookLogCreated = [];
    queueAdds.length = 0;
    paymentEmails.length = 0;
    vi.clearAllMocks();
  });

  it("rejects requests with a missing or wrong callback token (401)", async () => {
    const r1 = await post({ status: "PAID", external_id: "FC-EXT-1", id: "inv_1" });
    expect(r1.status).toBe(401);

    const r2 = await post(
      { status: "PAID", external_id: "FC-EXT-1", id: "inv_1" },
      { "x-callback-token": "wrong" },
    );
    expect(r2.status).toBe(401);

    expect(queueAdds.length).toBe(0);
  });

  it("returns 404 when the external_id matches no order", async () => {
    const res = await post(
      { status: "PAID", external_id: "FC-EXT-DOES-NOT-EXIST", id: "inv_x" },
      { "x-callback-token": "test-callback-token" },
    );
    expect(res.status).toBe(404);
    expect(queueAdds.length).toBe(0);
  });

  it("enqueues exactly one job on a valid first-time PAID webhook", async () => {
    const payload = { status: "PAID", external_id: "FC-EXT-1", id: "inv_1", paid_at: "2026-01-01T00:00:00Z" };
    const res = await post(payload, { "x-callback-token": "test-callback-token" });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.received).toBe(true);
    expect(body.order_id).toBe("order_1");

    expect(queueAdds.length).toBe(1);
    expect(queueAdds[0].name).toBe("generate-report");
    expect(queueAdds[0].data).toEqual({ orderId: "order_1" });

    expect(paymentEmails.length).toBe(1);
    expect(paymentEmails[0]).toEqual({
      to: "test@example.com",
      userName: "Test User",
      orderId: "order_1",
      trackingUrl: "https://example.test/thank-you?order=order_1&status=status-token-1",
      amount: 100,
      currency: "IDR",
    });

    // Order was transitioned to PAID.
    expect(db.orders[0].status).toBe("PAID");
  });

  it("is idempotent: a duplicate payload does NOT enqueue a second job", async () => {
    const payload = { status: "PAID", external_id: "FC-EXT-1", id: "inv_1" };

    const first = await post(payload, { "x-callback-token": "test-callback-token" });
    expect(first.status).toBe(200);
    expect(queueAdds.length).toBe(1);
    expect(paymentEmails.length).toBe(1);

    const second = await post(payload, { "x-callback-token": "test-callback-token" });
    expect(second.status).toBe(200);
    const body = await second.json();
    expect(body.duplicate).toBe(true);

    // Still only one job, one webhook log row.
    expect(queueAdds.length).toBe(1);
    expect(paymentEmails.length).toBe(1);
    expect(db.webhookLogCreated.length).toBe(1);
  });

  it("ignores non-PAID/SETTLED events without enqueueing a job", async () => {
    const res = await post(
      { status: "PENDING", external_id: "FC-EXT-1", id: "inv_1" },
      { "x-callback-token": "test-callback-token" },
    );
    expect(res.status).toBe(200);
    expect(queueAdds.length).toBe(0);
    expect(paymentEmails.length).toBe(0);
  });

  it("skips re-processing orders already in a post-paid state", async () => {
    // Order arrives already marked COMPLETED (e.g. webhook retry after long delay).
    db.orders[0].status = "COMPLETED";

    // Use a *different* payload so the idempotency log check doesn't short-circuit.
    const res = await post(
      { status: "PAID", external_id: "FC-EXT-1", id: "inv_1_retry" },
      { "x-callback-token": "test-callback-token" },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.already_processed).toBe(true);
    expect(queueAdds.length).toBe(0);
    expect(paymentEmails.length).toBe(0);
  });
});
