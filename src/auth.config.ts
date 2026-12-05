import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createGitHubProvider } from "@/lib/github-provider";

const authConfig = {
  providers: [
    createGitHubProvider(),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: () => null,
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/sign-in",
  },
} satisfies NextAuthConfig;

export default authConfig;
