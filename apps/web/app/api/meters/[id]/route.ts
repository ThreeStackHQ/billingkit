import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, meters, eq, and } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const patchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  stripeMeteringEventName: z.string().nullable().optional(),
  stripePriceId: z.string().nullable().optional(),
}).strict();

async function getMeter(workspaceId: string, id: string) {
  return db.query.meters.findFirst({
    where: and(eq(meters.id, id), eq(meters.workspaceId, workspaceId)),
  });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const meter = await getMeter(workspaceId!, params.id);
  if (!meter) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(meter);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const meter = await getMeter(workspaceId!, params.id);
  if (!meter) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = patchSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [updated] = await db.update(meters).set({ ...data.data, updatedAt: new Date() }).where(eq(meters.id, params.id)).returning();
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const meter = await getMeter(workspaceId!, params.id);
  if (!meter) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(meters).where(eq(meters.id, params.id));
  return new NextResponse(null, { status: 204 });
}
