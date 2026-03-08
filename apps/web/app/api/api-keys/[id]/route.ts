import { NextRequest, NextResponse } from "next/server";
import { db, apiKeys, eq, and, isNull } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const key = await db.query.apiKeys.findFirst({
    where: and(eq(apiKeys.id, params.id), eq(apiKeys.workspaceId, workspaceId!), isNull(apiKeys.revokedAt)),
  });
  if (!key) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.update(apiKeys).set({ revokedAt: new Date() }).where(eq(apiKeys.id, params.id));
  return new NextResponse(null, { status: 204 });
}
