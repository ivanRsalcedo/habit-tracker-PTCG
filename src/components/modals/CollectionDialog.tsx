import { useEffect, useState } from "react";
import { getCatalog, loadWithRetry } from "../../card-api";
import { useHabits } from "../../context/useHabits";
import type { CardBrief, CardCatalog } from "../../types/card";
import { Button } from "../Button";
import { CardDetail } from "../CardDetail";
import { CardGrid, type GridCard } from "../CardGrid";
import { Input } from "../Input";
import { Modal } from "./Modal";

type Filter = "owned" | "all" | "missing" | "wishlist";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "owned", label: "Owned" },
  { id: "all", label: "All" },
  { id: "missing", label: "Missing" },
  { id: "wishlist", label: "Wishlist" },
];

export function CollectionDialog({ onClose }: { onClose: () => void }) {
  const { user, collectedCards, wishlist, toggleWishlist } = useHabits();
  const [catalog, setCatalog] = useState<CardCatalog | null>(null);
  const [filter, setFilter] = useState<Filter>("owned");
  const [selectedSetId, setSelectedSetId] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<GridCard | null>(null);

  useEffect(() => loadWithRetry(getCatalog, setCatalog), []);

  const ownedById = new Map(collectedCards.map((card) => [card.id, card]));
  const selectedSet = catalog?.sets.find((set) => set.id === selectedSetId);
  const catalogCards = catalog?.sets.flatMap((set) => set.cards) ?? [];
  const inSet = (card: CardBrief) =>
    !selectedSetId ||
    card.id.slice(0, card.id.lastIndexOf("-")) === selectedSetId;

  let source: CardBrief[] = collectedCards;
  if (filter === "wishlist") source = wishlist;
  else if (filter === "all") source = catalogCards;
  else if (filter === "missing")
    source = catalogCards.filter((card) => !ownedById.has(card.id));

  const normalizedQuery = query.trim().toLowerCase();
  const matches: GridCard[] = source
    .filter(inSet)
    .filter((card) => card.name.toLowerCase().includes(normalizedQuery))
    .map((card) => ({
      id: card.id,
      name: card.name,
      image: card.image,
      count: ownedById.get(card.id)?.count ?? 0,
    }));

  const ownedCount = collectedCards.filter(inSet).length;
  const totalCount = selectedSet?.cards.length ?? catalog?.cardCount;

  function getEmptyMessage() {
    if (filter === "owned" && collectedCards.length === 0) {
      return "Your cards will appear here.";
    }
    if (filter === "wishlist" && wishlist.length === 0) {
      return user
        ? "Tap the heart on a card to add it to your wishlist."
        : "Create an account or sign in to use wishlists.";
    }
    if ((filter === "all" || filter === "missing") && !catalog) {
      return "Loading cards…";
    }
    return "No matching cards.";
  }

  return (
    <Modal title="Collection" size="wide" onClose={onClose}>
      {selected ? (
        <CardDetail
          card={selected}
          count={selected.count}
          wishlisted={wishlist.some((item) => item.id === selected.id)}
          onToggleWishlist={user ? () => toggleWishlist(selected) : undefined}
          onBack={() => setSelected(null)}
        />
      ) : (
        <>
          <p className="mt-4 text-sm text-muted">
            {ownedCount.toLocaleString()} /{" "}
            {totalCount?.toLocaleString() ?? "…"} cards
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input
              type="search"
              aria-label="Search cards"
              placeholder="Search cards…"
              className="w-full sm:min-w-0 sm:flex-1"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select
              aria-label="Filter by pack"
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
          <div className="mt-3 grid grid-cols-4 gap-2">
            {FILTERS.map(({ id, label }) => (
              <Button
                key={id}
                type="button"
                variant={filter === id ? "primary" : "secondary"}
                aria-pressed={filter === id}
                className="px-1 py-1.5 text-xs sm:text-sm"
                onClick={() => setFilter(id)}
              >
                {label}
              </Button>
            ))}
          </div>
          {matches.length === 0 ? (
            <p className="mt-4 text-muted">{getEmptyMessage()}</p>
          ) : (
            <CardGrid
              key={`${filter}-${selectedSetId}-${query}`}
              cards={matches}
              onSelect={setSelected}
            />
          )}
        </>
      )}
    </Modal>
  );
}
