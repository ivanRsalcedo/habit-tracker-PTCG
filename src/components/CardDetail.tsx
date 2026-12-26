import { useState } from "react";
import { IconGift, IconHeart, IconHeartFilled } from "@tabler/icons-react";
import type { CardBrief } from "../types/card";
import { Button } from "./Button";
import { CardArt } from "./CardArt";

type CardDetailProps = {
  card: CardBrief;
  count?: number;
  onBack: () => void;
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
  onGift?: () => Promise<void>;
};

export function CardDetail({
  card,
  count,
  onBack,
  wishlisted,
  onToggleWishlist,
  onGift,
}: CardDetailProps) {
  const [gifting, setGifting] = useState(false);

  async function handleGift() {
    setGifting(true);
    try {
      await onGift?.();
    } finally {
      setGifting(false);
    }
  }

  return (
    <div className="mt-4 flex flex-col items-center gap-3">
      <div className="w-full max-w-md">
        <CardArt key={card.id} card={card} />
      </div>
      {count ? <p className="text-sm text-muted">{count}x</p> : null}
      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" onClick={onBack}>
          Back
        </Button>
        {onToggleWishlist && (
          <Button
            type="button"
            variant="secondary"
            className="p-2 aria-pressed:border-dark aria-pressed:shadow-none"
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            onClick={onToggleWishlist}
          >
            {wishlisted ? (
              <IconHeartFilled size={18} className="text-red-400" aria-hidden="true" />
            ) : (
              <IconHeart size={18} aria-hidden="true" />
            )}
          </Button>
        )}
        {onGift && (
          <Button
            type="button"
            className="flex items-center gap-1.5"
            disabled={gifting}
            onClick={handleGift}
          >
            <IconGift size={20} aria-hidden="true" />
            Gift
          </Button>
        )}
      </div>
      {onGift && count === 1 && (
        <p className="text-xs text-muted">This is your only copy.</p>
      )}
    </div>
  );
}
