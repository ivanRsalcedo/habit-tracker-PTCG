import { HabitItem } from "./HabitItem";
import { useHabits } from "../context/useHabits";

export function HabitList() {
  const { habits } = useHabits();
  return (
    <div className="flex flex-col gap-3">
      {habits.map((habit) => (
        <HabitItem key={habit.id} habit={habit} />
      ))}
    </div>
  );
}
