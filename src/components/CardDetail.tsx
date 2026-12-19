import type { CardBrief } from "../types/card";
import { Button } from "./Button";
import { CardArt } from "./CardArt";

type CardDetailProps = {
  card: CardBrief;
  count?: number;
  onBack: () => void;
};

export function CardDetail({ card, count, onBack }: CardDetailProps) {
  return (
    <div className="mt-4 flex flex-col items-center gap-3">
      <div className="w-full max-w-md">
        <CardArt key={card.id} card={card} />
      </div>
      {count !== undefined && (
        <p className="text-sm text-muted">{count}x</p>
      )}
      <Button type="button" variant="secondary" onClick={onBack}>
        Back
      </Button>
    </div>
  );
}
