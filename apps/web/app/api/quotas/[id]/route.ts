import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, quotas, eq, and } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const patchSchema = z.object({
  limit: z.number().int().positive().optional(),
  alertThreshold: z.number().int().min(0).max(100).optional(),
  overageAction: z.enum(["block", "alert", "allow"]).optional(),
});

async function getQuota(workspaceId: string, id: string) {
  return db.query.quotas.findFirst({
    where: and(eq(quotas.id, id), eq(quotas.workspaceId, workspaceId)),
  });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const quota = await getQuota(workspaceId!, params.id);
  if (!quota) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(quota);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const quota = await getQuota(workspaceId!, params.id);
  if (!quota) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = patchSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [updated] = await db.update(quotas).set({ ...data.data, updatedAt: new Date() }).where(eq(quotas.id, params.id)).returning();
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const quota = await getQuota(workspaceId!, params.id);
  if (!quota) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(quotas).where(eq(quotas.id, params.id));
  return new NextResponse(null, { status: 204 });
}
