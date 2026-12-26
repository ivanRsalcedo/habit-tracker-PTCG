import { useState } from "react";
import type { CardBrief } from "../types/card";
import { Button } from "./Button";
import { CardArt } from "./CardArt";

export type GridCard = CardBrief & { count: number };

const PAGE_SIZE = 60;

type CardGridProps = {
  cards: GridCard[];
  onSelect: (card: GridCard) => void;
};

export function CardGrid({ cards, onSelect }: CardGridProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);

  return (
    <>
      <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3">
        {cards.slice(0, limit).map((card) => (
          <figure key={card.id}>
            <button
              type="button"
              aria-label={`Inspect ${card.name}`}
              className={`cursor-pointer transition duration-150 ease-out hover:scale-105 ${
                card.count === 0
                  ? "opacity-50 grayscale hover:opacity-100 hover:grayscale-0"
                  : ""
              }`}
              onClick={() => onSelect(card)}
            >
              <CardArt card={card} loading="lazy" />
            </button>
            <figcaption className="mt-1 text-center text-sm text-muted">
              {card.count > 0 ? `${card.count}x` : "\u00A0"}
            </figcaption>
          </figure>
        ))}
      </div>
      {cards.length > limit && (
        <Button
          type="button"
          variant="secondary"
          className="mx-auto mt-4 block"
          onClick={() => setLimit((n) => n + PAGE_SIZE)}
        >
          Show More
        </Button>
      )}
    </>
  );
}
