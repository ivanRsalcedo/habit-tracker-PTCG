import type { CardBrief, CardCatalog, CardSetBrief } from "./types/card";

const api = "https://api.tcgdex.net/v2/en";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${api}/${path}`);
  if (!response.ok) throw new Error("Couldn't load card data.");
  return response.json();
}

export function loadWithRetry<T>(
  load: () => Promise<T>,
  onLoad: (data: T) => void,
) {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;

  function attempt() {
    load()
      .then((data) => {
        if (!stopped) onLoad(data);
      })
      .catch(() => {
        if (!stopped) timer = setTimeout(attempt, 3000);
      });
  }

  attempt();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

async function fetchCatalog(): Promise<CardCatalog> {
  const [sets, cards] = await Promise.all([
    request<CardSetBrief[]>("sets"),
    request<CardBrief[]>("cards?category=eq:Pokemon&image=notnull:"),
  ]);
  const cardsBySet = new Map<string, CardBrief[]>();
  for (const card of cards) {
    const setId = card.id.slice(0, card.id.lastIndexOf("-"));
    const group = cardsBySet.get(setId) ?? [];
    group.push(card);
    cardsBySet.set(setId, group);
  }
  const availableSets = sets
    .map((set) => ({ ...set, cards: cardsBySet.get(set.id) ?? [] }))
    .filter((set) => set.cards.length > 0);
  return {
    sets: availableSets,
    cardCount: availableSets.reduce((total, set) => total + set.cards.length, 0),
  };
}

let catalogPromise: Promise<CardCatalog> | null = null;

export function getCatalog() {
  // only run if still null
  catalogPromise ??= fetchCatalog().catch((error) => {
    catalogPromise = null;
    throw error;
  });
  return catalogPromise;
}
