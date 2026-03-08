import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, customers, eq } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const createSchema = z.object({
  externalId: z.string().min(1).max(255),
  name: z.string().max(255).optional(),
  email: z.string().email().optional(),
  stripeCustomerId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export async function GET() {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const list = await db.query.customers.findMany({
    where: eq(customers.workspaceId, workspaceId!),
    orderBy: (c, { desc }) => [desc(c.createdAt)],
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const body = await req.json();
  const data = createSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [customer] = await db.insert(customers).values({ workspaceId: workspaceId!, ...data.data }).returning();
  return NextResponse.json(customer, { status: 201 });
}
