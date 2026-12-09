import { useState } from "react";
import type { CardBrief } from "../types/card";

type CardArtProps = {
  card: CardBrief;
  loading?: "lazy" | "eager";
};

export function CardArt({ card, loading }: CardArtProps) {
  const [failed, setFailed] = useState(false);

  return failed ? (
    <span
      role="img"
      aria-label={`${card.name}, image unavailable`}
      className="grid aspect-[5/7] place-items-center rounded bg-zinc-700 text-sm"
    >
      Image unavailable
    </span>
  ) : (
    <img
      src={`${card.image}/high.webp`}
      alt={`${card.name} Pokémon card`}
      width={600}
      height={825}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
