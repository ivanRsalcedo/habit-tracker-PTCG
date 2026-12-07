import { type ReactNode } from "react";
import type { Habit } from "../types/habit";
import { HabitContext } from "./useHabits";
import { isSameDay } from "date-fns";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { getCompletionCount } from "../utils/rewards";

type HabitProviderProps = {
  children: ReactNode;
};

export function HabitProvider({ children }: HabitProviderProps) {
  const [storedHabits, setHabits] = useLocalStorage<Habit[]>("Habits", []);
  const habits = storedHabits.filter((habit) => !habit.archived);
  const completedCount = getCompletionCount(storedHabits);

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
    setHabits((curr) =>
      curr.map((h) => {
        if (h.id !== id) return h;
        const alreadyDone = h.completions.some((c) => isSameDay(c, date));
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
        completedCount,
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
