import { useState } from "react";
import { format, isToday } from "date-fns";
import {
  IconArrowLeft,
  IconArrowRight,
  IconPokeball,
  IconUserCircle,
  IconUsers,
} from "@tabler/icons-react";
import { AuthDialog } from "./modals/AuthDialog";
import { Button } from "./Button";
import { Modal } from "./modals/Modal";
import { useHabits } from "../context/useHabits";

type HeaderProps = {
  visibleDates: Date[];
  onPrev: () => void;
  onNext: () => void;
};

export function Header({ visibleDates, onPrev, onNext }: HeaderProps) {
  const { user, habits } = useHabits();
  const [authOpen, setAuthOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const doneToday = habits.filter((h) =>
    h.completions.some((c) => isToday(c)),
  ).length;

  const dateRange = `${format(visibleDates[0], "MMM d")} – ${format(visibleDates.at(-1)!, "MMM d")}`;

  return (
    <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center justify-between gap-2 sm:contents">
        <div className="flex shrink-0 gap-2">
          <IconPokeball
            aria-hidden="true"
            className="size-13 shrink-0 sm:size-14"
          />
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold sm:text-3xl">Habit Tracker</h1>
            <span className="text-muted text-sm">
              {doneToday} / {habits.length} done today
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
          <Button
            variant="secondary"
            className="p-2"
            aria-label="Friends"
            title="Friends"
            onClick={() => setFriendsOpen(true)}
          >
            <IconUsers size={22} aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            className="p-2"
            aria-label={user ? `Account (${user.username})` : "Sign in"}
            title={user ? `Account (${user.username})` : "Sign in"}
            onClick={() => setAuthOpen(true)}
          >
            <IconUserCircle size={22} aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="flex w-full items-center justify-center gap-4 border-t border-white/10 pt-2 sm:w-auto sm:flex-col sm:items-end sm:gap-0 sm:border-t-0 sm:pt-0">
          <Button
            className="px-3 py-0 sm:hidden"
            aria-label="Previous week"
            title="Previous week"
            onClick={onPrev}
          >
            <IconArrowLeft size={20} aria-hidden="true" />
          </Button>
          <span className="whitespace-nowrap italic text-muted">
            {dateRange}
          </span>
          <Button
            className="px-3 py-0 sm:hidden"
            aria-label="Next week"
            title="Next week"
            onClick={onNext}
            disabled={visibleDates.some((d) => isToday(d))}
          >
            <IconArrowRight size={20} aria-hidden="true" />
          </Button>
          <div className="hidden gap-2 sm:flex">
            <Button
              className="px-3 py-0"
              aria-label="Previous week"
              title="Previous week"
              onClick={onPrev}
            >
              <IconArrowLeft size={20} aria-hidden="true" />
            </Button>
            <Button
              className="px-3 py-0"
              aria-label="Next week"
              title="Next week"
              onClick={onNext}
              disabled={visibleDates.some((d) => isToday(d))}
            >
              <IconArrowRight size={20} aria-hidden="true" />
            </Button>
          </div>
        </div>
      {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} />}
      {friendsOpen && (
        <Modal title="Friends" onClose={() => setFriendsOpen(false)}>
          <p className="mt-4 text-muted">Not yet!!</p>
        </Modal>
      )}
    </header>
  );
}
