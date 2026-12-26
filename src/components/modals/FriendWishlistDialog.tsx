import { useCallback, useEffect, useState } from "react";
import { IconRefresh } from "@tabler/icons-react";
import { useHabits } from "../../context/useHabits";
import type { CardBrief } from "../../types/card";
import { Button } from "../Button";
import { CardDetail } from "../CardDetail";
import { CardGrid, type GridCard } from "../CardGrid";
import { Modal } from "./Modal";

type FriendWishlistDialogProps = {
  friend: { id: string; username: string };
  onClose: () => void;
};

export function FriendWishlistDialog({
  friend,
  onClose,
}: FriendWishlistDialogProps) {
  const { collectedCards, refreshData } = useHabits();
  const [wishlist, setWishlist] = useState<CardBrief[]>([]);
  const [selected, setSelected] = useState<GridCard | null>(null);
  const [message, setMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadWishlist = useCallback(async () => {
    const res = await fetch(`/api/friends/${friend.id}/wishlist`);
    if (res.ok) setWishlist(await res.json());
  }, [friend.id]);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await loadWishlist();
    } finally {
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/friends/${friend.id}/wishlist`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setWishlist(json);
      });
    return () => {
      active = false;
    };
  }, [friend.id]);

  // better time comp
  const ownedById = new Map(collectedCards.map((card) => [card.id, card]));
  const cards: GridCard[] = wishlist.map((card) => ({
    id: card.id,
    name: card.name,
    image: card.image,
    count: ownedById.get(card.id)?.count ?? 0,
  }));

  async function gift(card: GridCard) {
    const res = await fetch(`/api/friends/${friend.id}/gift`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: card.id }),
    });

    if (res.ok) {
      setMessage(`Sent ${card.name} to ${friend.username}!`);
      await Promise.all([refreshData(), loadWishlist()]);
    } else {
      const json = await res.json();
      setMessage(json.error ?? "Could not send gift.");
    }
    setSelected(null);
  }

  return (
    <Modal
      title={`${friend.username}'s Wishlist`}
      size="wide"
      onClose={onClose}
    >
      {selected ? (
        <CardDetail
          card={selected}
          count={selected.count}
          onGift={selected.count >= 1 ? () => gift(selected) : undefined}
          onBack={() => setSelected(null)}
        />
      ) : (
        <>
          <div className="mt-4 flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              className="px-3 py-1 text-sm"
              onClick={onClose}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="ml-auto p-1.5"
              aria-label="Refresh wishlist"
              title="Refresh wishlist"
              disabled={isRefreshing}
              onClick={handleRefresh}
            >
              <IconRefresh size={18} aria-hidden="true" />
            </Button>
          </div>
          {message && <p className="mt-3 text-sm text-gold">{message}</p>}
          {cards.length === 0 ? (
            <p className="mt-4 text-muted">
              {friend.username} hasn't wishlisted anything yet.
            </p>
          ) : (
            <CardGrid cards={cards} onSelect={setSelected} />
          )}
        </>
      )}
    </Modal>
  );
}
