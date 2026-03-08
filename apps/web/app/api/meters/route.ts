import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, meters, eq, and } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";
import { getWorkspaceTier, TIER_LIMITS } from "@/lib/tier";

const createSchema = z.object({
  name: z.string().min(1).max(100),
  key: z.string().min(1).max(100).regex(/^[a-z0-9_]+$/),
  aggType: z.enum(["sum", "count", "max"]).optional(),
  resetPeriod: z.enum(["daily", "monthly", "never"]).optional(),
  stripeMeteringEventName: z.string().optional(),
  stripePriceId: z.string().optional(),
});

export async function GET() {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const list = await db.query.meters.findMany({
    where: eq(meters.workspaceId, workspaceId!),
    orderBy: (m, { desc }) => [desc(m.createdAt)],
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const { session, workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const tier = await getWorkspaceTier(workspaceId!);
  const limits = TIER_LIMITS[tier];
  const existing = await db.query.meters.findMany({ where: eq(meters.workspaceId, workspaceId!) });

  if (limits.meters !== Infinity && existing.length >= limits.meters) {
    return NextResponse.json({ error: `Tier limit: max ${limits.meters} meters on ${tier} plan` }, { status: 429 });
  }

  const body = await req.json();
  const data = createSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  // Check key uniqueness within workspace
  const dup = await db.query.meters.findFirst({
    where: and(eq(meters.workspaceId, workspaceId!), eq(meters.key, data.data.key)),
  });
  if (dup) return NextResponse.json({ error: "Meter key already exists" }, { status: 409 });

  const [meter] = await db.insert(meters).values({ workspaceId: workspaceId!, ...data.data }).returning();
  return NextResponse.json(meter, { status: 201 });
}
