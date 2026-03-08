import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, webhooks, eq, and } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const patchSchema = z.object({
  url: z.string().url().optional(),
  events: z.array(z.string()).min(1).optional(),
  isActive: z.boolean().optional(),
});

async function getWebhook(workspaceId: string, id: string) {
  return db.query.webhooks.findFirst({
    where: and(eq(webhooks.id, id), eq(webhooks.workspaceId, workspaceId)),
  });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const webhook = await getWebhook(workspaceId!, params.id);
  if (!webhook) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ...webhook, secret: undefined });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const webhook = await getWebhook(workspaceId!, params.id);
  if (!webhook) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = patchSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const [updated] = await db.update(webhooks).set(data.data).where(eq(webhooks.id, params.id)).returning();
  return NextResponse.json({ ...updated, secret: undefined });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;
  const webhook = await getWebhook(workspaceId!, params.id);
  if (!webhook) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(webhooks).where(eq(webhooks.id, params.id));
  return new NextResponse(null, { status: 204 });
}
