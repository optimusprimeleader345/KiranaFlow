import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Demo accounts pre-configured for instant fallback or standard login
export const DEMO_ACCOUNTS = [
  {
    id: "demo-retailer-id",
    email: "demo@retailer.com",
    name: "Demo Retailer",
    role: "RETAILER",
    password: "retailer123",
  },
  {
    id: "admin-distributor-id",
    email: "admin@fmcg.com",
    name: "Distributor Admin",
    role: "ADMIN",
    password: "admin123",
  },
  {
    id: "rahul-kirana-id",
    email: "rahul@kirana.com",
    name: "Rahul Sharma (Kirana)",
    role: "RETAILER",
    password: "retailer123",
  },
  {
    id: "priya-store-id",
    email: "priya@store.com",
    name: "Priya Patel",
    role: "RETAILER",
    password: "retailer123",
  },
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "kiranaflow-default-secret-production-32-chars",
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        // 1. First check if it matches a pre-configured demo account
        const matchedDemo = DEMO_ACCOUNTS.find(
          (d) => d.email.toLowerCase() === email.toLowerCase() && d.password === password
        );

        if (matchedDemo) {
          // If in database, ensure user record exists, otherwise return demo user
          try {
            const dbUser = await prisma.user.findUnique({ where: { email: matchedDemo.email } });
            if (dbUser) {
              return {
                id: dbUser.id,
                email: dbUser.email,
                name: dbUser.name,
                role: dbUser.role,
              };
            }
          } catch (err) {
            console.warn("DB lookup error during demo auth, using fallback:", err);
          }

          return {
            id: matchedDemo.id,
            email: matchedDemo.email,
            name: matchedDemo.name,
            role: matchedDemo.role,
          };
        }

        // 2. Query database for normal accounts
        try {
          const user = await prisma.user.findUnique({ where: { email } });
          if (!user) return null;

          const valid = await bcrypt.compare(password, user.passwordHash);
          if (!valid) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (dbErr) {
          console.error("Database error during authorize:", dbErr);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
});
