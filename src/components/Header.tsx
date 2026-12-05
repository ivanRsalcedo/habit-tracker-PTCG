import { format, isToday } from "date-fns";
import { IconPokeball } from "@tabler/icons-react";
import { Button } from "./Button";
import { useHabits } from "../context/useHabits";

type HeaderProps = {
  visibleDates: Date[];
  onPrev: () => void;
  onNext: () => void;
};

export function Header({ visibleDates, onPrev, onNext }: HeaderProps) {
  const { habits } = useHabits();
  const doneToday = habits.filter((h) =>
    h.completions.some((c) => isToday(c)),
  ).length;

  const dateRange = `${format(visibleDates[0], "MMM d")} – ${format(visibleDates.at(-1)!, "MMM d")}`;

  return (
    <header className="flex items-center justify-between">
      <div className="flex gap-2">
        <IconPokeball
          aria-hidden="true"
          className="size-13 text-violet-400 sm:size-14"
        />
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold sm:text-3xl">Habit Tracker</h1>
          <span className="text-zinc-400 text-sm">
            {doneToday} / {habits.length} done today
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="italic text-zinc-400">
          {dateRange}
        </span>
        <div className="flex gap-2">
          <Button className="px-3 py-0" onClick={onPrev}>
            Prev
          </Button>
          <Button
            className="px-3 py-0"
            onClick={onNext}
            disabled={visibleDates.some((d) => isToday(d))}
          >
            Next
          </Button>
        </div>
      </div>
    </header>
  );
}
