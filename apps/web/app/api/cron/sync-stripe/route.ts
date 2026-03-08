import { NextRequest, NextResponse } from "next/server";
import { db, events, meters, customers, eq, and, sql } from "@billingkit/db";
import { getStripe } from "@/lib/stripe";
import { timingSafeEqual } from "crypto";

function verifyCronSecret(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  try {
    const provided = Buffer.from(auth.slice(7));
    const expected = Buffer.from(secret);
    if (provided.length !== expected.length) return false;
    return timingSafeEqual(provided, expected);
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  if (!verifyCronSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const unsyncedEvents = await db.query.events.findMany({
    where: eq(events.syncedToStripe, false),
    limit: 100,
    orderBy: (e, { asc }) => [asc(e.createdAt)],
    with: { meter: true, customer: true },
  });

  let synced = 0;
  let failed = 0;

  for (const event of unsyncedEvents) {
    const meter = event.meter;
    if (!meter.stripeMeteringEventName) {
      // Mark as synced (nothing to sync)
      await db.update(events).set({ syncedToStripe: true }).where(eq(events.id, event.id));
      synced++;
      continue;
    }

    const customer = event.customer;
    if (!customer.stripeCustomerId) {
      failed++;
      continue;
    }

    try {
      await (getStripe() as unknown as { billing: { meterEvents: { create: (data: unknown) => Promise<unknown> } } }).billing.meterEvents.create({
        event_name: meter.stripeMeteringEventName,
        payload: {
          stripe_customer_id: customer.stripeCustomerId,
          value: String(event.value),
        },
        timestamp: Math.floor(event.timestamp.getTime() / 1000),
        identifier: event.id,
      });

      await db.update(events).set({ syncedToStripe: true }).where(eq(events.id, event.id));
      synced++;
    } catch (err) {
      console.error(`Failed to sync event ${event.id}:`, err);
      failed++;
    }
  }

  return NextResponse.json({ synced, failed, total: unsyncedEvents.length });
}
