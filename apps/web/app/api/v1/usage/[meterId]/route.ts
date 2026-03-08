import { NextRequest, NextResponse } from "next/server";
import { db, events, meters, customers, eq, and, gte, lte, sql } from "@billingkit/db";
import { authenticateApiKey, corsHeaders } from "@/lib/auth-helpers";

const cors = corsHeaders();

// In-memory cache: key → { value, expiresAt }
const cache = new Map<string, { value: number; expiresAt: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 min

function getWindowStart(resetPeriod: string): Date {
  const now = new Date();
  if (resetPeriod === "daily") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (resetPeriod === "monthly") return new Date(now.getFullYear(), now.getMonth(), 1);
  return new Date(0); // never → epoch
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: cors });
}

export async function GET(req: NextRequest, { params }: { params: { meterId: string } }) {
  const { workspaceId, error } = await authenticateApiKey(req.headers.get("authorization"));
  if (error) return new NextResponse(error.body, { status: error.status, headers: cors });

  const { searchParams } = req.nextUrl;
  const customerId = searchParams.get("customerId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const meter = await db.query.meters.findFirst({
    where: and(eq(meters.id, params.meterId), eq(meters.workspaceId, workspaceId!)),
  });
  if (!meter) return NextResponse.json({ error: "Meter not found" }, { status: 404, headers: cors });

  let customer = null;
  if (customerId) {
    customer = await db.query.customers.findFirst({
      where: and(eq(customers.externalId, customerId), eq(customers.workspaceId, workspaceId!)),
    });
    if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404, headers: cors });
  }

  const windowStart = from ? new Date(from) : getWindowStart(meter.resetPeriod);
  const windowEnd = to ? new Date(to) : new Date();

  const cacheKey = `${params.meterId}:${customer?.id ?? "all"}:${windowStart.getTime()}:${windowEnd.getTime()}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json({ value: cached.value, meterId: params.meterId, customerId, from: windowStart, to: windowEnd }, { headers: cors });
  }

  const conditions = [
    eq(events.meterId, params.meterId),
    eq(events.workspaceId, workspaceId!),
    gte(events.timestamp, windowStart),
    lte(events.timestamp, windowEnd),
  ];
  if (customer) conditions.push(eq(events.customerId, customer.id));

  let value = 0;
  if (meter.aggType === "sum") {
    const [res] = await db.execute<{ total: string }>(sql`SELECT SUM(value) as total FROM events WHERE meter_id = ${params.meterId} AND workspace_id = ${workspaceId} AND timestamp >= ${windowStart} AND timestamp <= ${windowEnd}${customer ? sql` AND customer_id = ${customer.id}` : sql``}`);
    value = Number(res?.total ?? 0);
  } else if (meter.aggType === "count") {
    const [res] = await db.execute<{ total: string }>(sql`SELECT COUNT(*) as total FROM events WHERE meter_id = ${params.meterId} AND workspace_id = ${workspaceId} AND timestamp >= ${windowStart} AND timestamp <= ${windowEnd}${customer ? sql` AND customer_id = ${customer.id}` : sql``}`);
    value = Number(res?.total ?? 0);
  } else if (meter.aggType === "max") {
    const [res] = await db.execute<{ total: string }>(sql`SELECT MAX(value) as total FROM events WHERE meter_id = ${params.meterId} AND workspace_id = ${workspaceId} AND timestamp >= ${windowStart} AND timestamp <= ${windowEnd}${customer ? sql` AND customer_id = ${customer.id}` : sql``}`);
    value = Number(res?.total ?? 0);
  }

  cache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL });

  return NextResponse.json({ value, meterId: params.meterId, customerId, aggType: meter.aggType, from: windowStart, to: windowEnd }, { headers: cors });
}
