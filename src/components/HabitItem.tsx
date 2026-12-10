import { Input } from "./Input";
import { Button } from "./Button";
import { DeleteHabitDialog } from "./DeleteHabitDialog";
import { IconTrash } from "@tabler/icons-react";
import type { Habit } from "../types/habit";
import { useHabits } from "../context/useHabits";
import { useState } from "react";
import { isSameDay, subDays, format, isFuture } from "date-fns";

type HabitItemProps = {
  habit: Habit;
  visibleDates: Date[];
};

export function HabitItem({ habit, visibleDates }: HabitItemProps) {
  const { deleteHabit, toggleHabit, renameHabit } = useHabits();
  const [name, setName] = useState(habit.name);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const streak = getStreak(habit.completions);

  return (
    <div className="flex flex-col gap-3 rounded-lg border-2 border-dark bg-linear-to-b/srgb from-panel to-panel-end p-4 shadow-panel">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center">
          <Input
            variant="inline"
            aria-label={`Rename ${habit.name}`}
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            onBlur={(event) => {
              const trimmedName = name.trim();

              if (trimmedName === "") {
                setName(habit.name);
              } else {
                renameHabit(habit.id, trimmedName);
                setName(trimmedName);
              }

              event.currentTarget.scrollLeft = 0;
            }}
            onKeyDown={(event) => {
              // Just to prevent accidental saves during IME input (e.g. Japanese)
              if (event.nativeEvent.isComposing) return;

              if (event.key === "Enter") event.currentTarget.blur();

              if (event.key === "Escape") setName(habit.name);
            }}
            title={habit.name}
            className="flex-1 text-xl"
          />
          {streak !== 0 && (
            <span
              className="text-sm text-gold"
              aria-label={`${streak} day streak`}
            >
              <span aria-hidden="true">🔥</span> {streak}
            </span>
          )}
        </div>
        <Button
          variant="ghost-destructive"
          className="text-sm"
          aria-label={`Delete ${habit.name}`}
          title={`Delete ${habit.name}`}
          onClick={() => setConfirmingDelete(true)}
        >
          <IconTrash size={20} aria-hidden="true" />
        </Button>
      </div>
      <div className="flex gap-1.5">
        {visibleDates.map((date) => (
          <Button
            className="flex flex-1 flex-col items-center gap-0.5 px-0 text-sm"
            key={date.toISOString()}
            disabled={isFuture(date)}
            onClick={() => toggleHabit(habit.id, date)}
            variant={
              habit.completions.some((d) => isSameDay(date, d))
                ? "primary"
                : "secondary"
            }
          >
            <span className="font-medium">{format(date, "EEE")}</span>
            <span>{format(date, "d")}</span>
          </Button>
        ))}
      </div>
      {confirmingDelete && (
        <DeleteHabitDialog
          habitName={habit.name}
          onClose={() => setConfirmingDelete(false)}
          onConfirm={() => {
            setConfirmingDelete(false);
            deleteHabit(habit.id);
          }}
        />
      )}
    </div>
  );
}

function getStreak(completions: Date[]) {
  let streak = 0;
  let date = new Date();

  if (!completions.some((c) => isSameDay(c, date))) {
    date = subDays(date, 1);
  }

  while (completions.some((c) => isSameDay(c, date))) {
    streak++;
    date = subDays(date, 1);
  }

  return streak;
}
