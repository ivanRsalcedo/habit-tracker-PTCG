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
      <div className="max-w-2xl mx-auto p-4 flex flex-col gap-4">
        <Header
          visibleDates={visibleDates}
          onNext={() => setWeekOffset((o) => o + 1)}
          onPrev={() => setWeekOffset((o) => o - 1)}
        />
        <RewardsPanel />
        <HabitForm />
        <HabitList visibleDates={visibleDates} />
      </div>
    </HabitProvider>
  );
}
