import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, events, meters, customers, eq, and, isNull, sql } from "@billingkit/db";
import { authenticateApiKey, corsHeaders } from "@/lib/auth-helpers";
import { getWorkspaceTier, TIER_LIMITS } from "@/lib/tier";
import { dispatchWebhook } from "@/lib/webhooks";
import { sendThresholdAlert } from "@/lib/alerts";

const cors = corsHeaders();

const eventSchema = z.object({
  customerId: z.string().min(1),
  metric: z.string().min(1),
  value: z.number().int().positive().optional().default(1),
  timestamp: z.string().datetime().optional(),
  idempotencyKey: z.string().max(255).optional(),
});

const bulkSchema = z.array(eventSchema).min(1).max(100);

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: cors });
}

export async function POST(req: NextRequest) {
  const { workspaceId, error } = await authenticateApiKey(req.headers.get("authorization"));
  if (error) return new NextResponse(error.body, { status: error.status, headers: cors });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers: cors });

  const parsed = bulkSchema.safeParse(Array.isArray(body) ? body : [body]);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues }, { status: 400, headers: cors });

  // Check tier limits
  const tier = await getWorkspaceTier(workspaceId!);
  const limits = TIER_LIMITS[tier];
  if (limits.eventsPerMonth !== Infinity) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [{ count }] = await db.execute<{ count: number }>(
      sql`SELECT COUNT(*) as count FROM events WHERE workspace_id = ${workspaceId} AND created_at >= ${monthStart}`
    );
    if (Number(count) + parsed.data.length > limits.eventsPerMonth) {
      return NextResponse.json({ error: "Monthly event limit exceeded" }, { status: 429, headers: cors });
    }
  }

  const inserted: string[] = [];
  const skipped: string[] = [];

  for (const evt of parsed.data) {
    // Resolve meter
    const meter = await db.query.meters.findFirst({
      where: and(eq(meters.workspaceId, workspaceId!), eq(meters.key, evt.metric)),
    });
    if (!meter) { skipped.push(evt.metric); continue; }

    // Resolve or create customer
    let customer = await db.query.customers.findFirst({
      where: and(eq(customers.workspaceId, workspaceId!), eq(customers.externalId, evt.customerId)),
    });
    if (!customer) {
      [customer] = await db.insert(customers).values({
        workspaceId: workspaceId!,
        externalId: evt.customerId,
      }).returning();
    }

    try {
      const [ev] = await db.insert(events).values({
        workspaceId: workspaceId!,
        meterId: meter.id,
        customerId: customer.id,
        value: evt.value,
        idempotencyKey: evt.idempotencyKey,
        timestamp: evt.timestamp ? new Date(evt.timestamp) : new Date(),
      }).onConflictDoNothing({ target: events.idempotencyKey }).returning();

      if (ev) inserted.push(ev.id);
    } catch (_e) {
      skipped.push(evt.idempotencyKey ?? "unknown");
    }
  }

  return NextResponse.json({ inserted: inserted.length, skipped: skipped.length }, { status: 200, headers: cors });
}
