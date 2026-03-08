import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStripe, PLAN_PRICE_IDS } from "@/lib/stripe";
import { db, subscriptions, users, workspaces, eq } from "@billingkit/db";
import { requireWorkspace } from "@/lib/auth-helpers";

const checkoutSchema = z.object({
  planId: z.enum(["pro", "team"]),
});

export async function POST(req: NextRequest) {
  const { session, workspaceId, error } = await requireWorkspace();
  if (error) return error;

  const body = await req.json();
  const data = checkoutSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.issues }, { status: 400 });

  const user = await db.query.users.findFirst({ where: eq(users.id, session!.user.id) });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Get or create stripe customer
  let sub = await db.query.subscriptions.findFirst({ where: eq(subscriptions.workspaceId, workspaceId!) });
  let stripeCustomerId = sub?.stripeCustomerId;

  if (!stripeCustomerId) {
    const customer = await getStripe().customers.create({
      email: user.email,
      metadata: { userId: user.id, workspaceId: workspaceId! },
    });
    stripeCustomerId = customer.id;

    // Upsert subscription record
    if (sub) {
      await db.update(subscriptions).set({ stripeCustomerId }).where(eq(subscriptions.id, sub.id));
    } else {
      await db.insert(subscriptions).values({
        userId: user.id,
        workspaceId: workspaceId!,
        tier: "free",
        stripeCustomerId,
      });
    }
  }

  const checkoutSession = await getStripe().checkout.sessions.create({
    customer: stripeCustomerId,
    mode: "subscription",
    line_items: [{ price: PLAN_PRICE_IDS[data.data.planId], quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
    metadata: { userId: user.id, workspaceId: workspaceId!, tier: data.data.planId },
    subscription_data: { metadata: { tier: data.data.planId } },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
