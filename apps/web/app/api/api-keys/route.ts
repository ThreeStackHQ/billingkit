import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, apiKeys, eq } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";

const createSchema = z.object({
  name: z.string().min(1).max(100),
});

export async function GET() {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const keys = await db.query.apiKeys.findMany({
    where: eq(apiKeys.workspaceId, workspaceId!),
    orderBy: (k, { desc }) => [desc(k.createdAt)],
  });

  return NextResponse.json(keys.map((k) => ({
    id: k.id,
    name: k.name,
    keyPrefix: k.keyPrefix,
    lastUsedAt: k.lastUsedAt,
    createdAt: k.createdAt,
    revokedAt: k.revokedAt,
  })));
}

export async function POST(req: NextRequest) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const body = await req.json();
  const data = createSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const rawKey = "bk_live_" + randomBytes(16).toString("hex");
  const keyPrefix = rawKey.slice(0, 16);
  const keyHash = await bcrypt.hash(rawKey, 10);

  const [key] = await db.insert(apiKeys).values({
    workspaceId: workspaceId!,
    name: data.data.name,
    keyPrefix,
    keyHash,
  }).returning();

  return NextResponse.json({ ...key, key: rawKey }, { status: 201 });
}
