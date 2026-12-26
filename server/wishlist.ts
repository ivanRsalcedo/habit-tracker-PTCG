import { Router } from "express";
import { getUserId, requireAuth } from "./auth.ts";
import { prisma } from "./db.ts";
import type { Prisma } from "../generated/prisma/client.ts";

// call anytime a user gets new cards
export function removeFromWishlist(
  tx: Prisma.TransactionClient,
  userId: string,
  cardIds: string[],
) {
  return tx.wishlistItem.deleteMany({
    where: { userId, cardId: { in: cardIds } },
  });
}

export const wishlistRouter = Router();
wishlistRouter.use(requireAuth);

// add any card (owned or not) to wishlist
wishlistRouter.post("/wishlist", async (req, res) => {
  const userId = getUserId(req);
  const cardId = String(req.body?.id ?? "");
  const name = String(req.body?.name ?? "");
  const image = String(req.body?.image ?? "");
  if (!cardId || !name || !image) {
    res.status(400).json({ error: "Invalid card." });
    return;
  }

  await prisma.wishlistItem.upsert({
    where: { userId_cardId: { userId, cardId } },
    create: { userId, cardId, name, image },
    update: {},
  });
  res.status(201).json({ ok: true });
});

wishlistRouter.delete("/wishlist/:cardId", async (req, res) => {
  await prisma.wishlistItem.deleteMany({
    where: { userId: getUserId(req), cardId: req.params.cardId },
  });
  res.json({ ok: true });
});
