import type { Habit } from "../types/habit";

export const COMPLETIONS_PER_PACK = 5;

export function getCompletionCount(habits: Habit[]) {
  return habits.reduce((total, habit) => total + habit.completions.length, 0);
}
