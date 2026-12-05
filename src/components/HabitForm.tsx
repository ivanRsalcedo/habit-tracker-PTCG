import { Input } from "./Input";
import { Button } from "./Button";
import { useState, type SubmitEvent } from "react";
import { useHabits } from "../context/useHabits.js";

export function HabitForm() {
  const [name, setName] = useState("");
  const { addHabit } = useHabits();

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    if (name.trim() === "") return;
    setName("");
    addHabit(name);
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <Input
        value={name}
        aria-label="New habit"
        onChange={(e) => setName(e.target.value)}
        className="flex-1"
        placeholder="New habit..."
      />
      <Button
        disabled={name.trim() === ""}
        className="rounded-lg px-4 py-2 font-medium"
      >
        Add Habit
      </Button>
    </form>
  );
}
