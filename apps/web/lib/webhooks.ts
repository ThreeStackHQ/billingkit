import { db, webhooks, webhookDeliveries, eq, and } from "@billingkit/db";
import { createHmac } from "crypto";

async function sendWebhook(
  webhookId: string,
  webhookUrl: string,
  secret: string,
  event: string,
  payload: unknown,
  attempt: number
): Promise<{ statusCode: number; responseBody: string }> {
  const body = JSON.stringify({ event, payload, timestamp: Date.now() });
  const sig = "sha256=" + createHmac("sha256", secret).update(body).digest("hex");

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-BillingKit-Signature": sig,
      "X-BillingKit-Event": event,
    },
    body,
    signal: AbortSignal.timeout(15_000),
  });

  const responseBody = await res.text().catch(() => "");
  return { statusCode: res.status, responseBody };
}

export async function dispatchWebhook(workspaceId: string, event: string, payload: unknown) {
  const hooks = await db.query.webhooks.findMany({
    where: (w, { eq, and }) => and(eq(w.workspaceId, workspaceId), eq(w.isActive, true)),
  });

  for (const hook of hooks) {
    if (!hook.events.includes(event)) continue;

    const [delivery] = await db
      .insert(webhookDeliveries)
      .values({ webhookId: hook.id, event, payload: payload as Record<string, unknown> })
      .returning();

    const delays = [0, 5_000, 10_000, 20_000];
    let attempt = 0;
    let success = false;

    const tryDeliver = async () => {
      for (let i = 0; i < 3 && !success; i++) {
        if (delays[i] > 0) await new Promise((r) => setTimeout(r, delays[i]));
        attempt++;
        try {
          const { statusCode, responseBody } = await sendWebhook(hook.id, hook.url, hook.secret, event, payload, attempt);
          await db
            .update(webhookDeliveries)
            .set({ statusCode, responseBody, attempts: attempt, deliveredAt: statusCode < 400 ? new Date() : null })
            .where(eq(webhookDeliveries.id, delivery.id));
          if (statusCode < 400) {
            success = true;
          }
        } catch (err) {
          await db
            .update(webhookDeliveries)
            .set({ attempts: attempt, responseBody: String(err) })
            .where(eq(webhookDeliveries.id, delivery.id));
        }
      }
    };

    setImmediate(() => { tryDeliver().catch(console.error); });
  }
}
