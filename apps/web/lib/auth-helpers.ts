import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { db, apiKeys, workspaces, eq, isNull } from "@billingkit/db";
import bcrypt from "bcryptjs";
import { timingSafeEqual, createHash } from "crypto";

export async function getSession() {
  return auth();
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session, error: null };
}

export async function requireWorkspace() {
  const { session, error } = await requireSession();
  if (error || !session) return { session: null, workspaceId: null, error: error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const workspaceId = session.user.workspaceId;
  if (!workspaceId) return { session: null, workspaceId: null, error: NextResponse.json({ error: "No workspace" }, { status: 403 }) };
  return { session, workspaceId, error: null };
}

export async function authenticateApiKey(authHeader: string | null): Promise<{
  workspaceId: string | null;
  error: NextResponse | null;
}> {
  if (!authHeader?.startsWith("Bearer ")) {
    return { workspaceId: null, error: NextResponse.json({ error: "Missing API key" }, { status: 401 }) };
  }
  const rawKey = authHeader.slice(7);
  if (!rawKey.startsWith("bk_live_")) {
    return { workspaceId: null, error: NextResponse.json({ error: "Invalid API key format" }, { status: 401 }) };
  }

  const keyPrefix = rawKey.slice(0, 16);
  const candidates = await db.query.apiKeys.findMany({
    where: (k, { eq, isNull, and }) => and(eq(k.keyPrefix, keyPrefix), isNull(k.revokedAt)),
  });

  for (const candidate of candidates) {
    const valid = await bcrypt.compare(rawKey, candidate.keyHash);
    if (valid) {
      // Update lastUsedAt async
      db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, candidate.id)).catch(() => {});
      return { workspaceId: candidate.workspaceId, error: null };
    }
  }

  return { workspaceId: null, error: NextResponse.json({ error: "Invalid API key" }, { status: 401 }) };
}

export function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}
