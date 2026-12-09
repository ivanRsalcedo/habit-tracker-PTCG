import { createContext, useContext } from "react";
import type { Habit } from "../types/habit";
import type { CollectedCard, Pack } from "../types/card";

type Context = {
  habits: Habit[];
  remainingCompletions: number;
  collectedCards: CollectedCard[];
  claimPack: (pack: Pack) => void;
  addHabit: (name: string) => void;
  deleteHabit: (id: string) => void;
  toggleHabit: (id: string, date: Date) => void;
  renameHabit: (id: string, newName: string) => void;
};

export const HabitContext = createContext<null | Context>(null);

export function useHabits() {
  const habitContext = useContext(HabitContext);
  if (habitContext == null) throw new Error("Null context");

  return habitContext;
}
