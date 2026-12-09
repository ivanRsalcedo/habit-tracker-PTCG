import type { CollectedCard } from "../types/card";
import { CardArt } from "./CardArt";
import { Modal } from "./Modal";

type CollectionDialogProps = {
  cards: CollectedCard[];
  onClose: () => void;
};

export function CollectionDialog({ cards, onClose }: CollectionDialogProps) {
  return (
    <Modal title="Collection" size="wide" onClose={onClose}>
      {cards.length === 0 ? (
        <p className="mt-4 text-zinc-400">Your cards will appear here.</p>
      ) : (
        <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3">
          {cards.map((card) => (
            <figure key={card.id}>
              <CardArt card={card} loading="lazy" />
              <figcaption className="mt-1 text-center text-sm text-zinc-400">
                {card.count}x
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </Modal>
  );
}
