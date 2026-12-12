import { Header } from "./components/Header";
import { HabitForm } from "./components/HabitForm";
import { HabitList } from "./components/HabitList";
import { RewardsPanel } from "./components/RewardsPanel";
import { HabitProvider } from "./context/HabitProvider";
import { useState } from "react";
import { addWeeks, eachDayOfInterval, endOfWeek, startOfWeek } from "date-fns";

export default function App() {
  const [weekOffset, setWeekOffset] = useState(0);

  const week = addWeeks(new Date(), weekOffset);

  const visibleDates = eachDayOfInterval({
    start: startOfWeek(week, { weekStartsOn: 1 }),
    end: endOfWeek(week, { weekStartsOn: 1 }),
  });

  return (
    <HabitProvider>
      <div className="bg-linear-to-b/srgb from-panel to-panel-end">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <Header
            visibleDates={visibleDates}
            onNext={() => setWeekOffset((o) => o + 1)}
            onPrev={() => setWeekOffset((o) => o - 1)}
          />
        </div>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1 p-3 sm:p-4">
        <main className="flex flex-col gap-4 rounded-3xl border-4 border-gold bg-surface p-3 shadow-shell sm:p-4">
          <RewardsPanel />
          <HabitForm />
          <HabitList visibleDates={visibleDates} />
        </main>
      </div>
      <footer className="mt-18 bg-linear-to-b/srgb from-panel to-panel-end italic px-3 py-2 text-center text-xs text-muted">
        <a
          href="https://www.linkedin.com/in/ivanrsalcedo/"
          className="text-ink hover:text-white"
        >
          ivan salcedo
        </a>
        <span aria-hidden="true" className="mx-2">
          ·
        </span>
        <a
          href="https://codeberg.org/ivansalcedo/habit-tracker-PTCG"
          className="text-ink hover:text-white"
        >
          source code
        </a>
      </footer>
    </HabitProvider>
  );
}
