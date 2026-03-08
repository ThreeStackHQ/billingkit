import { NextRequest, NextResponse } from "next/server";
import { db, quotas, meters, customers, events, eq, and, gte, sql } from "@billingkit/db";
import { authenticateApiKey, corsHeaders } from "@/lib/auth-helpers";
import { dispatchWebhook } from "@/lib/webhooks";
import { sendThresholdAlert } from "@/lib/alerts";

const cors = corsHeaders();

// 1s TTL cache
const cache = new Map<string, { data: unknown; expiresAt: number }>();

function getWindowStart(resetPeriod: string): Date {
  const now = new Date();
  if (resetPeriod === "daily") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (resetPeriod === "monthly") return new Date(now.getFullYear(), now.getMonth(), 1);
  return new Date(0);
}

function getResetAt(resetPeriod: string): Date {
  const now = new Date();
  if (resetPeriod === "daily") {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return d;
  }
  if (resetPeriod === "monthly") {
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }
  return new Date(9999, 0, 1);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: cors });
}

export async function GET(req: NextRequest, { params }: { params: { customerId: string; meterKey: string } }) {
  const { workspaceId, error } = await authenticateApiKey(req.headers.get("authorization"));
  if (error) return new NextResponse(error.body, { status: error.status, headers: cors });

  const cacheKey = `${workspaceId}:${params.customerId}:${params.meterKey}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data, { headers: cors });
  }

  const meter = await db.query.meters.findFirst({
    where: and(eq(meters.key, params.meterKey), eq(meters.workspaceId, workspaceId!)),
  });
  if (!meter) return NextResponse.json({ error: "Meter not found" }, { status: 404, headers: cors });

  const customer = await db.query.customers.findFirst({
    where: and(eq(customers.externalId, params.customerId), eq(customers.workspaceId, workspaceId!)),
  });
  if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404, headers: cors });

  const quota = await db.query.quotas.findFirst({
    where: and(eq(quotas.meterId, meter.id), eq(quotas.customerId, customer.id), eq(quotas.workspaceId, workspaceId!)),
  });
  if (!quota) return NextResponse.json({ error: "No quota configured" }, { status: 404, headers: cors });

  const windowStart = getWindowStart(meter.resetPeriod);
  const resetAt = getResetAt(meter.resetPeriod);

  // Calculate current usage
  const [res] = await db.execute<{ total: string }>(
    sql`SELECT ${meter.aggType === "sum" ? sql`SUM(value)` : meter.aggType === "count" ? sql`COUNT(*)` : sql`MAX(value)`} as total FROM events WHERE meter_id = ${meter.id} AND customer_id = ${customer.id} AND workspace_id = ${workspaceId} AND timestamp >= ${windowStart}`
  );
  const current = Number(res?.total ?? 0);
  const percentUsed = Math.round((current / quota.limit) * 1000) / 10;
  const allowed = quota.overageAction !== "block" || current < quota.limit;

  const data = {
    allowed,
    current,
    limit: quota.limit,
    percentUsed,
    resetAt,
    overageAction: quota.overageAction,
  };

  cache.set(cacheKey, { data, expiresAt: Date.now() + 1_000 });

  // Fire threshold alerts async
  setImmediate(async () => {
    try {
      const threshold = quota.alertThreshold ?? 80;
      if (percentUsed >= 100 && !quota.alertSentAt100) {
        await db.update(quotas).set({ alertSentAt100: new Date() }).where(eq(quotas.id, quota.id));
        await dispatchWebhook(workspaceId!, "quota.exceeded", { customerId: params.customerId, meterKey: params.meterKey, current, limit: quota.limit });
        // Find workspace owner email
        const ws = await db.query.workspaces.findFirst({ where: eq(db._.fullSchema.workspaces.id, workspaceId!) });
        if (ws) {
          const user = await db.query.users.findFirst({ where: eq(db._.fullSchema.users.id, ws.userId) });
          if (user?.email) await sendThresholdAlert(user.email, meter.name, customer.externalId, percentUsed, quota.limit, `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`);
        }
      } else if (percentUsed >= threshold && !quota.alertSentAt80) {
        await db.update(quotas).set({ alertSentAt80: new Date() }).where(eq(quotas.id, quota.id));
        await dispatchWebhook(workspaceId!, "quota.warning", { customerId: params.customerId, meterKey: params.meterKey, current, limit: quota.limit, percentUsed });
      }
    } catch (e) { console.error(e); }
  });

  return NextResponse.json(data, { headers: cors });
}
