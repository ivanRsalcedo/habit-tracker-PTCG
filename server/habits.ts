import { Router } from "express";
import { getUserId, requireAuth } from "./auth.ts";
import { prisma } from "./db.ts";
import { removeFromWishlist } from "./wishlist.ts";

const COMPLETIONS_PER_PACK = 3;

export const habitsRouter = Router();
habitsRouter.use(requireAuth);

habitsRouter.get("/data", async (req, res) => {
  const userId = getUserId(req);
  const [user, habits, cards, wishlist] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { packPoints: true, preferredPack: true },
    }),
    prisma.habit.findMany({
      where: { userId, archived: false },
      include: { completions: { select: { completedDate: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.userCard.findMany({
      where: { userId },
      select: { cardId: true, name: true, image: true, count: true },
    }),
    prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  res.json({
    packPoints: user?.packPoints ?? 0,
    preferredPack: user?.preferredPack ?? "base1",
    wishlist: wishlist.map((item) => ({
      id: item.cardId,
      name: item.name,
      image: item.image,
    })),
    habits: habits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      completions: habit.completions.map((c) =>
        c.completedDate.toISOString().slice(0, 10),
      ),
    })),
    cards: cards.map((card) => ({
      id: card.cardId,
      name: card.name,
      image: card.image,
      count: card.count,
    })),
  });
});

habitsRouter.post("/habits", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Habit name is required." });
    return;
  }

  const habit = await prisma.habit.create({
    data: { userId: getUserId(req), name },
  });
  res.status(201).json({ id: habit.id, name: habit.name, completions: [] });
});

habitsRouter.patch("/habits/:id", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Habit name is required." });
    return;
  }

  const result = await prisma.habit.updateMany({
    where: { id: req.params.id, userId: getUserId(req), archived: false },
    data: { name },
  });
  if (result.count === 0) {
    res.status(404).json({ error: "Habit not found." });
    return;
  }
  res.json({ id: req.params.id, name });
});

habitsRouter.delete("/habits/:id", async (req, res) => {
  const result = await prisma.habit.updateMany({
    where: { id: req.params.id, userId: getUserId(req), archived: false },
    data: { archived: true },
  });
  if (result.count === 0) {
    res.status(404).json({ error: "Habit not found." });
    return;
  }
  res.json({ ok: true });
});

habitsRouter.post("/habits/:id/toggle", async (req, res) => {
  const userId = getUserId(req);
  const dateStr = String(req.body?.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    res.status(400).json({ error: "Invalid date." });
    return;
  }
  const completedDate = new Date(`${dateStr}T00:00:00.000Z`);

  const habit = await prisma.habit.findFirst({
    where: { id: req.params.id, userId },
  });
  if (!habit) {
    res.status(404).json({ error: "Habit not found." });
    return;
  }

  const packPoints = await prisma.$transaction(async (tx) => {
    const existing = await tx.habitCompletion.findUnique({
      where: {
        habitId_completedDate: { habitId: habit.id, completedDate },
      },
    });

    if (existing) {
      await tx.habitCompletion.delete({
        where: {
          habitId_completedDate: { habitId: habit.id, completedDate },
        },
      });
    } else {
      await tx.habitCompletion.create({
        data: { habitId: habit.id, userId, completedDate },
      });
    }

    const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    const nextPoints = Math.max(0, user.packPoints + (existing ? -1 : 1));
    await tx.user.update({
      where: { id: userId },
      data: { packPoints: nextPoints },
    });
    return nextPoints;
  });

  res.json({ packPoints });
});

habitsRouter.post("/packs/claim", async (req, res) => {
  const userId = getUserId(req);
  const cards = Array.isArray(req.body?.cards) ? req.body.cards : [];
  if (cards.length === 0) {
    res.status(400).json({ error: "No cards provided." });
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: { id: userId, packPoints: { gte: COMPLETIONS_PER_PACK } },
      data: { packPoints: { decrement: COMPLETIONS_PER_PACK } },
    });
    if (updated.count === 0) return null;

    const acquiredIds: string[] = [];
    for (const card of cards) {
      const cardId = String(card.id ?? "");
      const name = String(card.name ?? "");
      const image = String(card.image ?? "");
      if (!cardId || !name || !image) continue;

      await tx.userCard.upsert({
        where: { userId_cardId: { userId, cardId } },
        create: { userId, cardId, name, image, count: 1 },
        update: { count: { increment: 1 } },
      });
      acquiredIds.push(cardId);
    }
    await removeFromWishlist(tx, userId, acquiredIds);

    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { packPoints: true },
    });
    return user.packPoints;
  });

  if (result === null) {
    res.status(400).json({ error: "Not enough pack points." });
    return;
  }
  res.json({ packPoints: result });
});

habitsRouter.patch("/preferences", async (req, res) => {
  const preferredPack = String(req.body?.preferredPack ?? "").trim();
  if (!preferredPack) {
    res.status(400).json({ error: "Preferred pack is required." });
    return;
  }

  await prisma.user.update({
    where: { id: getUserId(req) },
    data: { preferredPack },
  });
  res.json({ preferredPack });
});
