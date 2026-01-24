import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { prisma } from "./lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  trustHost: true,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "passport" && user) {
        const uuid = account.providerAccountId;
        const name = user.name;
        const email = user.email || "";
        user.id = account.providerAccountId;

        // 将 Passport 用户同步到本地数据库
        try {
          const syncedUser = await prisma.user.upsert({
            where: { uuid: uuid },
            update: { name, email },
            create: { uuid, name, email },
          });
          // 将数据库中的 ID 赋值回 user 对象，供后续 jwt 回调使用
          (user as any).localId = syncedUser.id;
          return true;
        } catch (error) {
          console.error("Failed to sync passport user to db:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.localId = (user as any).localId;
      }

      // 处理手动更新 session 的情况 (update() 被调用时)
      if (trigger === "update" && session) {
        if (session.name !== undefined) token.name = session.name;
        if (session.email !== undefined) token.email = session.email;
        if (session.enable_notification !== undefined)
          token.enable_notification = session.enable_notification;
        if (session.emergency_contact_email !== undefined)
          token.emergency_contact_email = session.emergency_contact_email;
      }

      // 如果是首次登录，从数据库加载初始信息
      if (
        token.localId &&
        !token.enable_notification &&
        token.enable_notification !== false
      ) {
        const localUser = await prisma.user.findUnique({
          where: { id: token.localId as number },
        });
        if (localUser) {
          token.name = localUser.name;
          token.email = localUser.email;
          token.enable_notification = localUser.enable_notification;
        }
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token?.localId) {
        session.user = session.user || {};
        session.user.id = String(token.localId);
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.enable_notification = token.enable_notification;
        session.user.emergency_contact_email = token.emergency_contact_email;
      }
      return session;
    },
  },
});
