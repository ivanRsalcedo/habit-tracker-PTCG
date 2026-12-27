import bcrypt from "bcryptjs";
import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import passport from "passport";
import { prisma } from "./db.ts";
import { publicUserSelect, type PublicUser } from "./strategies/local.ts";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not signed in." });
    return;
  }
  next();
}

export function getUserId(req: Express.Request) {
  return (req.user as PublicUser).id;
}

export const authRouter = Router();

authRouter.post("/signup", async (req, res, next) => {
  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const username = String(req.body?.username ?? "").trim();
  const password = String(req.body?.password ?? "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Enter a valid email." });
    return;
  }
  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
    res.status(400).json({
      error: "Username must be 3–20 characters (letters, numbers, _ or -).",
    });
    return;
  }
  if (password.length < 8 || password.length > 72) {
    res.status(400).json({ error: "Password must be 8–72 characters." });
    return;
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { username: { equals: username, mode: "insensitive" } },
      ],
    },
  });
  if (existing) {
    res.status(409).json({
      error:
        existing.email === email
          ? "Email is already in use."
          : "Username is already taken.",
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, username, passwordHash },
    select: publicUserSelect, // exc. pword hash
  });

  req.login(user, (error) => {
    if (error) {
      next(error);
      return;
    }
    res.status(201).json(user);
  });
});

authRouter.post("/login", (req, res, next) => {
  passport.authenticate(
    "local",
    (error: unknown, user: PublicUser | false, info?: { message?: string }) => {
      if (error) {
        next(error);
        return;
      }
      if (!user) {
        res
          .status(401)
          .json({ error: info?.message ?? "Invalid email or password." });
        return;
      }
      req.login(user, (loginError) => {
        if (loginError) {
          next(loginError);
          return;
        }
        res.json({
          id: user.id,
          email: user.email,
          username: user.username,
          packPoints: user.packPoints,
          preferredPack: user.preferredPack,
        });
      });
    },
  )(req, res, next);
});

authRouter.post("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) {
      next(error);
      return;
    }
    res.json({ ok: true });
  });
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});
