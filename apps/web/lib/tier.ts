import { db, subscriptions, workspaces, eq } from "@billingkit/db";

export type Tier = "free" | "pro" | "team";

export const TIER_LIMITS = {
  free: {
    meters: 1,
    eventsPerMonth: 10_000,
    projects: 1,
  },
  pro: {
    meters: 10,
    eventsPerMonth: Infinity,
    projects: 5,
  },
  team: {
    meters: Infinity,
    eventsPerMonth: Infinity,
    projects: Infinity,
  },
} as const;

export async function getUserTier(userId: string): Promise<Tier> {
  const sub = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
    orderBy: (s, { desc }) => [desc(s.createdAt)],
  });
  if (!sub || sub.status !== "active") return "free";
  return sub.tier as Tier;
}

export async function getWorkspaceTier(workspaceId: string): Promise<Tier> {
  const ws = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, workspaceId),
  });
  if (!ws) return "free";
  return getUserTier(ws.userId);
}
