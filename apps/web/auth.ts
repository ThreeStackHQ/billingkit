import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { db, users, workspaces, apiKeys, eq } from "@billingkit/db";
import { randomBytes } from "crypto";
import { z } from "zod";

declare module "next-auth" {
  interface Session {
    user: { id: string; workspaceId: string } & DefaultSession["user"];
  }
}

async function getOrCreateWorkspace(userId: string, name: string): Promise<string> {
  const existing = await db.query.workspaces.findFirst({
    where: eq(workspaces.userId, userId),
  });
  if (existing) return existing.id;

  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30) + "-" + randomBytes(4).toString("hex");
  const [ws] = await db.insert(workspaces).values({ userId, name: name + "'s workspace", slug }).returning();

  // Create default API key
  const rawKey = "bk_live_" + randomBytes(16).toString("hex");
  const keyPrefix = rawKey.slice(0, 16);
  const keyHash = await bcrypt.hash(rawKey, 10);
  await db.insert(apiKeys).values({ workspaceId: ws.id, name: "Default", keyPrefix, keyHash });

  return ws.id;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(credentials) {
        const parsed = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(credentials);
        if (!parsed.success) return null;
        const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
        if (!user || !user.passwordHash) return null;
        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "github" && profile?.login) {
        const email = (user.email ?? (profile as { email?: string }).email) ?? "";
        if (!email) return false;
        const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
        if (!existing) {
          await db.insert(users).values({
            email,
            name: user.name ?? String(profile.login),
            githubId: String(profile.id),
          });
        } else if (!existing.githubId) {
          await db.update(users).set({ githubId: String(profile.id) }).where(eq(users.id, existing.id));
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await db.query.users.findFirst({ where: eq(users.email, user.email) });
        if (dbUser) {
          token.id = dbUser.id;
          token.workspaceId = await getOrCreateWorkspace(dbUser.id, dbUser.name ?? dbUser.email);
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.workspaceId = token.workspaceId as string;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
