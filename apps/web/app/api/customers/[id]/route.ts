import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, customers, eq, and } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const patchSchema = z.object({
  name: z.string().max(255).optional(),
  email: z.string().email().optional(),
  stripeCustomerId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

async function getCustomer(workspaceId: string, id: string) {
  return db.query.customers.findFirst({
    where: and(eq(customers.id, id), eq(customers.workspaceId, workspaceId)),
  });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const customer = await getCustomer(workspaceId!, params.id);
  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(customer);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const customer = await getCustomer(workspaceId!, params.id);
  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = patchSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [updated] = await db.update(customers).set({ ...data.data, updatedAt: new Date() }).where(eq(customers.id, params.id)).returning();
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const customer = await getCustomer(workspaceId!, params.id);
  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(customers).where(eq(customers.id, params.id));
  return new NextResponse(null, { status: 204 });
}
