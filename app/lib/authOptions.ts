// lib/auth.ts
import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],
  // v5 默认使用 JWT 模式，不需要显式配置 strategy: "jwt"
  callbacks: {
    // 登录成功后，将 GitHub 返回的用户信息添加到 session 中
    async session({ session, token }) {
      if (token?.sub) {
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
})