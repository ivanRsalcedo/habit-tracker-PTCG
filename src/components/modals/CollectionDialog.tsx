import { useState } from "react";
import type { CardCatalog, CollectedCard } from "../../types/card";
import { CardArt } from "../CardArt";
import { CardDetail } from "../CardDetail";
import { Input } from "../Input";
import { Modal } from "./Modal";

type CollectionDialogProps = {
  cards: CollectedCard[];
  catalog: CardCatalog | null;
  onClose: () => void;
};

export function CollectionDialog({
  cards,
  catalog,
  onClose,
}: CollectionDialogProps) {
  const [selectedSetId, setSelectedSetId] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CollectedCard | null>(null);
  const selectedSet = catalog?.sets.find((set) => set.id === selectedSetId);
  const setCards = selectedSetId
    ? cards.filter(
        (card) => card.id.slice(0, card.id.lastIndexOf("-")) === selectedSetId,
      )
    : cards;
  const ownedCount = setCards.length;
  const totalCount = selectedSet?.cards.length ?? catalog?.cardCount;
  const normalizedQuery = query.trim().toLowerCase();
  const visibleCards = normalizedQuery
    ? setCards.filter((card) =>
        card.name.toLowerCase().includes(normalizedQuery),
      )
    : setCards;

  return (
    <Modal title="Collection" size="wide" onClose={onClose}>
      {selected ? (
        <CardDetail
          card={selected}
          count={selected.count}
          onBack={() => setSelected(null)}
        />
      ) : (
        <>
          <p className="mt-4 text-sm text-muted">
            {ownedCount.toLocaleString()} / {totalCount?.toLocaleString() ?? "…"} cards
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input
              type="search"
              aria-label="Search collection"
              placeholder="Search cards…"
              className="w-full sm:min-w-0 sm:flex-1"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select
              aria-label="Filter collection by pack"
              className="w-full rounded-lg border-2 border-dark bg-page/60 px-3 py-2 text-ink outline-none focus:border-ink sm:w-auto sm:max-w-64"
              value={selectedSetId}
              onChange={(event) => setSelectedSetId(event.target.value)}
            >
              <option value="">All Packs</option>
              {catalog?.sets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name}
                </option>
              ))}
            </select>
          </div>
          {visibleCards.length === 0 ? (
            <p className="mt-4 text-muted">
              {cards.length === 0
                ? "Your cards will appear here."
                : "No matching cards."}
            </p>
          ) : (
            <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3">
              {visibleCards.map((card) => (
                <figure key={card.id}>
                  <button
                    type="button"
                    aria-label={`Inspect ${card.name}`}
                    className="cursor-pointer transition-transform duration-150 ease-out hover:scale-105"
                    onClick={() => setSelected(card)}
                  >
                    <CardArt card={card} loading="lazy" />
                  </button>
                  <figcaption className="mt-1 text-center text-sm text-muted">
                    {card.count}x
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
