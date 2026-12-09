import type { Habit } from "../types/habit";
import type { CardBrief, CardSet, Pack } from "../types/card";

export const COMPLETIONS_PER_PACK = 3;
export const PACK_SIZE = 6;
export const CARDS_FOR_MAX_LEVEL = 10_000;

export function getCompletionCount(habits: Habit[]) {
  return habits.reduce((total, habit) => total + habit.completions.length, 0);
}

export function getLevel(collected: number) {
  return Math.min(
    100,
    1 + Math.floor(99 * (collected / CARDS_FOR_MAX_LEVEL) ** 0.75),
  );
}

export function createPack(set: CardSet): Pack {
  const cards: CardBrief[] = [];

  for (let i = 0; i < PACK_SIZE; i++) {
    const index = Math.floor(Math.random() * set.cards.length);
    cards.push(set.cards[index]);
  }

  return {
    id: crypto.randomUUID(),
    setId: set.id,
    setName: set.name,
    logo: set.logo,
    cards,
  };
}
