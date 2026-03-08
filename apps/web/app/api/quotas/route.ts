import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, quotas, eq } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const createSchema = z.object({
  meterId: z.string().uuid(),
  customerId: z.string().uuid(),
  limit: z.number().int().positive(),
  alertThreshold: z.number().int().min(0).max(100).optional(),
  overageAction: z.enum(["block", "alert", "allow"]).optional(),
});

export async function GET() {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const list = await db.query.quotas.findMany({
    where: eq(quotas.workspaceId, workspaceId!),
    orderBy: (q, { desc }) => [desc(q.createdAt)],
    with: { meter: true, customer: true },
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const body = await req.json();
  const data = createSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [quota] = await db.insert(quotas).values({ workspaceId: workspaceId!, ...data.data }).returning();
  return NextResponse.json(quota, { status: 201 });
}
