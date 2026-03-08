import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, webhooks, eq } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";
import { randomBytes } from "crypto";

const createSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1).optional(),
});

export async function GET() {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const list = await db.query.webhooks.findMany({
    where: eq(webhooks.workspaceId, workspaceId!),
    orderBy: (w, { desc }) => [desc(w.createdAt)],
  });
  return NextResponse.json(list.map((w) => ({ ...w, secret: undefined })));
}

export async function POST(req: NextRequest) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const body = await req.json();
  const data = createSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const secret = randomBytes(32).toString("hex");
  const [webhook] = await db.insert(webhooks).values({
    workspaceId: workspaceId!,
    url: data.data.url,
    secret,
    events: data.data.events ?? ["quota.warning", "quota.exceeded", "quota.overage"],
  }).returning();

  return NextResponse.json({ ...webhook, secret }, { status: 201 });
}
