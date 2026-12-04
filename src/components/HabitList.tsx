import { HabitItem } from "./HabitItem";
import type { Habit } from "../types/habit";

type HabitListProps = {
  habits: Habit[],
  deleteHabit: (id: string) => void;
  toggleHabit: (id: string, date: Date) => void;
};

export function HabitList({ habits, deleteHabit, toggleHabit }: HabitListProps) {
  return (
    <div className="flex flex-col gap-3">
      {habits.map((habit) => (
        <HabitItem deleteHabit={deleteHabit} toggleHabit={toggleHabit} key={habit.id} habit={habit} />
      ))}
    </div>
  );
}
