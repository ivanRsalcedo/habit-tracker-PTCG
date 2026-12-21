import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { prisma } from "../db.ts";

export const publicUserSelect = {
  id: true,
  email: true,
  username: true,
  packPoints: true,
  preferredPack: true,
};

export type PublicUser = {
  id: string;
  email: string;
  username: string;
  packPoints: number;
  preferredPack: string;
};

// login check email + pass
passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const user = await prisma.user.findUnique({
          where: { email: email.trim().toLowerCase() },
        });
        if (!user) {
          return done(null, false, { message: "Invalid email or password." });
        }

        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) {
          return done(null, false, { message: "Invalid email or password." });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    },
  ),
);

// save user's id inside session cookie
passport.serializeUser((user, done) => {
  done(null, (user as PublicUser).id);
});

// load user to req.user 
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
    done(null, user ?? false);
  } catch (error) {
    done(error);
  }
});
