import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db, users, workspaces, apiKeys, eq } from "@billingkit/db";
import { randomBytes } from "crypto";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = signupSchema.parse(body);

    const existing = await db.query.users.findFirst({ where: eq(users.email, data.email) });
    if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

    const passwordHash = await bcrypt.hash(data.password, 12);
    const [user] = await db.insert(users).values({ email: data.email, name: data.name, passwordHash }).returning();

    // Auto-create workspace + API key
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30) + "-" + randomBytes(4).toString("hex");
    const [ws] = await db.insert(workspaces).values({ userId: user.id, name: data.name + "'s workspace", slug }).returning();

    const rawKey = "bk_live_" + randomBytes(16).toString("hex");
    const keyPrefix = rawKey.slice(0, 16);
    const keyHash = await bcrypt.hash(rawKey, 10);
    await db.insert(apiKeys).values({ workspaceId: ws.id, name: "Default", keyPrefix, keyHash });

    return NextResponse.json({ id: user.id, email: user.email, apiKey: rawKey }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
