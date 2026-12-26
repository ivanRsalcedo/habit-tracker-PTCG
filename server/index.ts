import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import express from "express";
import session from "express-session";
import passport from "passport";
import { authRouter } from "./auth.ts";
import { prisma } from "./db.ts";
import { friendsRouter } from "./friends.ts";
import { habitsRouter } from "./habits.ts";
import { wishlistRouter } from "./wishlist.ts";

const app = express();
app.set("trust proxy", 1);
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET ?? "dev-only-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 day
    },
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
    }),
  }),
);
app.use(passport.session());

app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api", habitsRouter);
app.use("/api", friendsRouter);
app.use("/api", wishlistRouter);

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT ?? 3001);
  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`);
  });
}

export default app;
