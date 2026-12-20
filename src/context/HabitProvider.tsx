import { type ReactNode } from "react";
import type { Habit } from "../types/habit";
import { HabitContext } from "./useHabits";
import { isSameDay } from "date-fns";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { COMPLETIONS_PER_PACK } from "../utils/rewards";
import type { CollectedCard, Pack } from "../types/card";

type HabitProviderProps = {
  children: ReactNode;
};

export function HabitProvider({ children }: HabitProviderProps) {
  const [storedHabits, setHabits] = useLocalStorage<Habit[]>("Habits", []);
  const [collectedCards, setCollectedCards] = useLocalStorage<CollectedCard[]>(
    "HabitCards",
    [],
  );
  const habits = storedHabits.filter((habit) => !habit.archived);
  const [packPoints, setPackPoints] = useLocalStorage("HabitPackCompletions", 0);

  function claimPack(pack: Pack) {
    setCollectedCards((curr) => {
      const cardsById = new Map(curr.map((card) => [card.id, card]));
      for (const card of pack.cards) {
        const existing = cardsById.get(card.id);
        cardsById.set(card.id, {
          ...card,
          count: (existing?.count ?? 0) + 1,
        });
      }
      return [...cardsById.values()];
    });
    setPackPoints((curr) => Math.max(0, curr - COMPLETIONS_PER_PACK));
  }

  function addHabit(name: string) {
    setHabits((curr) => [
      ...curr,
      { id: crypto.randomUUID(), name, completions: [] },
    ]);
  }

  function deleteHabit(id: string) {
    setHabits((curr) =>
      curr.map((habit) =>
        habit.id === id ? { ...habit, archived: true } : habit,
      ),
    );
  }

  function toggleHabit(id: string, date: Date) {
    const habit = storedHabits.find((h) => h.id === id);
    if (!habit) return;
    const alreadyDone = habit.completions.some((c) => isSameDay(c, date));

    setPackPoints((curr) => Math.max(0, curr + (alreadyDone ? -1 : 1)));
    setHabits((curr) =>
      curr.map((h) => {
        if (h.id !== id) return h;
        const completions = alreadyDone
          ? h.completions.filter((c) => !isSameDay(c, date))
          : [...h.completions, date];

        return { ...h, completions };
      }),
    );
  }

  function renameHabit(id: string, newName: string) {
    const trimmed = newName.trim();
    if (trimmed === "") return;

    setHabits((curr) =>
      curr.map((h) => (h.id === id ? { ...h, name: trimmed } : h)),
    );
  }

  return (
    <HabitContext
      value={{
        habits,
        packPoints,
        collectedCards,
        claimPack,
        addHabit,
        deleteHabit,
        toggleHabit,
        renameHabit,
      }}
    >
      {children}
    </HabitContext>
  );
}
