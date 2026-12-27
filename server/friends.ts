import { Router } from "express";
import { getUserId, requireAuth } from "./auth.ts";
import { prisma } from "./db.ts";
import { removeFromWishlist } from "./wishlist.ts";

export const friendsRouter = Router();
friendsRouter.use(requireAuth);

async function areFriends(userA: string, userB: string) {
  const row = await prisma.friendship.findFirst({
    where: {
      status: "accepted",
      OR: [
        { requesterId: userA, addresseeId: userB },
        { requesterId: userB, addresseeId: userA },
      ],
    },
  });
  return row !== null; // {...} or null if friendship exists
}

friendsRouter.get("/friends", async (req, res) => {
  const userId = getUserId(req);
  const friendships = await prisma.friendship.findMany({
    where: { OR: [{ requesterId: userId }, { addresseeId: userId }] },
    include: {
      requester: { select: { id: true, username: true } },
      addressee: { select: { id: true, username: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({
    friends: friendships
      .filter((f) => f.status === "accepted")
      .map((f) => ({
        friendshipId: f.id,
        user: f.requesterId === userId ? f.addressee : f.requester,
      })),
    incoming: friendships
      .filter((f) => f.status === "pending" && f.addresseeId === userId)
      .map((f) => ({ friendshipId: f.id, user: f.requester })),
    sent: friendships
      .filter((f) => f.status === "pending" && f.requesterId === userId)
      .map((f) => ({ friendshipId: f.id, user: f.addressee })),
  });
});

friendsRouter.post("/friends/request", async (req, res) => {
  const userId = getUserId(req);
  const username = String(req.body?.username ?? "").trim();
  if (!username) {
    res.status(400).json({ error: "Enter a username." });
    return;
  }

  const target = await prisma.user.findFirst({
    where: { username: { equals: username, mode: "insensitive" } },
  });
  if (!target) {
    res.status(404).json({ error: "User not found." });
    return;
  }
  if (target.id === userId) {
    res.status(400).json({ error: "You cannot add yourself." });
    return;
  }

  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { requesterId: userId, addresseeId: target.id },
        { requesterId: target.id, addresseeId: userId },
      ],
    },
  });
  if (existing) {
    res.status(409).json({
      // existing res/conflict status code
      error:
        existing.status === "accepted"
          ? "Already friends."
          : "Friend request already pending.",
    });
    return;
  }

  await prisma.friendship.create({
    data: { requesterId: userId, addresseeId: target.id },
  });
  res.status(201).json({ ok: true });
});

friendsRouter.post("/friends/:id/accept", async (req, res) => {
  const result = await prisma.friendship.updateMany({
    where: {
      id: req.params.id,
      addresseeId: getUserId(req),
      status: "pending",
    },
    data: { status: "accepted" },
  });
  if (result.count === 0) {
    res.status(404).json({ error: "Request not found." });
    return;
  }
  res.json({ ok: true });
});

// remove a friend, or decline/cancel a request
friendsRouter.delete("/friends/:id", async (req, res) => {
  const userId = getUserId(req);
  const result = await prisma.friendship.deleteMany({
    where: {
      id: req.params.id,
      OR: [{ requesterId: userId }, { addresseeId: userId }],
    },
  });
  if (result.count === 0) {
    res.status(404).json({ error: "Friendship not found." });
    return;
  }
  res.json({ ok: true });
});

// get friend's wish list
friendsRouter.get("/friends/:friendId/wishlist", async (req, res) => {
  const friendId = req.params.friendId;
  if (!(await areFriends(getUserId(req), friendId))) {
    res.status(403).json({ error: "Not friends with this user." });
    return;
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: friendId },
    orderBy: { createdAt: "desc" },
  });
  res.json(
    items.map((item) => ({
      id: item.cardId,
      name: item.name,
      image: item.image,
    })),
  );
});

// gift card to friend
friendsRouter.post("/friends/:friendId/gift", async (req, res) => {
  const userId = getUserId(req);
  const friendId = req.params.friendId;
  const cardId = String(req.body?.cardId ?? "");

  // good incase friend removes near gifting and prevents stranger gifting
  if (!(await areFriends(userId, friendId))) {
    res.status(403).json({ error: "Not friends with this user." });
    return;
  }

  const sent = await prisma.$transaction(async (tx) => {
    const card = await tx.userCard.findUnique({
      where: { userId_cardId: { userId, cardId } },
    });
    if (!card) return false;

    // only dec if at least 1 copy
    const taken = await tx.userCard.updateMany({
      where: { userId, cardId, count: { gte: 1 } },
      data: { count: { decrement: 1 } },
    });
    if (taken.count === 0) return false;
    await tx.userCard.deleteMany({ where: { userId, cardId, count: 0 } });

    await tx.userCard.upsert({
      where: { userId_cardId: { userId: friendId, cardId } },
      create: {
        userId: friendId,
        cardId,
        name: card.name,
        image: card.image,
        count: 1,
      },
      update: { count: { increment: 1 } },
    });
    await removeFromWishlist(tx, friendId, [cardId]);
    await tx.gift.create({
      data: {
        senderId: userId,
        recipientId: friendId,
        cardId,
        cardName: card.name,
        cardImage: card.image,
      },
    });
    return true;
  });

  if (!sent) {
    res.status(400).json({ error: "You don't own that card." });
    return;
  }
  res.json({ ok: true });
});

friendsRouter.get("/gifts", async (req, res) => {
  const gifts = await prisma.gift.findMany({
    where: { recipientId: getUserId(req) },
    include: { sender: { select: { username: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  res.json(gifts);
});

// get num of unseen gifts
friendsRouter.get("/gifts/unseen", async (req, res) => {
  const count = await prisma.gift.count({
    where: { recipientId: getUserId(req), seen: false },
  });
  res.json({ count });
});

// when gift is seen
friendsRouter.post("/gifts/seen", async (req, res) => {
  await prisma.gift.updateMany({
    where: { recipientId: getUserId(req), seen: false },
    data: { seen: true },
  });
  res.json({ ok: true });
});
