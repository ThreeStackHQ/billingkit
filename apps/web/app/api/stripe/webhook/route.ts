import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { db, subscriptions, users, workspaces, eq } from "@billingkit/db";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 });
  }

  const subscription = event.data.object as Stripe.Subscription;

  if (["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) {
    const stripeSubId = subscription.id;
    const stripeCustomerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
    const tier = (subscription.metadata?.tier as "free" | "pro" | "team") ?? "free";
    const status = subscription.status as "active" | "canceled" | "trialing" | "past_due";
    const currentPeriodEnd = new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000);

    // Try to find existing sub
    const existing = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.stripeSubscriptionId, stripeSubId),
    });

    if (existing) {
      await db.update(subscriptions).set({ tier, status, currentPeriodEnd, updatedAt: new Date() }).where(eq(subscriptions.stripeSubscriptionId, stripeSubId));
    } else {
      // Find user by stripe customer id
      const sub = await db.query.subscriptions.findFirst({ where: eq(subscriptions.stripeCustomerId, stripeCustomerId) });
      if (sub) {
        await db.update(subscriptions).set({ stripeSubscriptionId: stripeSubId, tier, status, currentPeriodEnd, updatedAt: new Date() }).where(eq(subscriptions.id, sub.id));
      }
    }
  }

  return NextResponse.json({ received: true });
}
