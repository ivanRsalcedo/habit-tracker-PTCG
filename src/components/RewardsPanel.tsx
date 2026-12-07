import { useState } from "react";
import { IconStack2 } from "@tabler/icons-react";
import { Button } from "./Button";
import { useHabits } from "../context/useHabits";
import { COMPLETIONS_PER_PACK } from "../utils/rewards";

export function RewardsPanel() {
  const { completedCount } = useHabits();
  const [logoFailed, setLogoFailed] = useState(false);
  const progress = Math.min(completedCount, COMPLETIONS_PER_PACK);

  return (
    <section
      aria-label="Card rewards"
      className="grid gap-4 rounded-xl bg-zinc-800 p-4 sm:grid-cols-2 sm:gap-5"
    >
      <div className="flex items-center justify-center sm:border-r sm:border-zinc-700 sm:pr-5">
        <div className="flex w-full max-w-64 items-center justify-center h-28">
          {logoFailed ? (
            <span className="text-xl font-semibold">Base Set</span>
          ) : (
            <img
              src="https://assets.tcgdex.net/en/base/base1/logo.webp"
              alt="Base Set"
              className="size-full object-contain"
              onError={() => setLogoFailed(true)}
            />
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-2xl font-semibold sm:text-3xl">
            <span className="text-zinc-400">Lv.</span> 1
          </span>
          <Button
            variant="secondary"
            className="flex items-center gap-2 rounded-lg border border-zinc-600 px-3 py-2 text-violet-200"
            disabled
            aria-label="Collection, 0 cards"
            title="Collection"
          >
            <IconStack2 size={20} aria-hidden="true" />
            <span className="text-xs font-medium sm:text-sm">0 / 10,000</span>
          </Button>
        </div>
        <div
          role="progressbar"
          aria-label="Habit completions toward a pack"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={COMPLETIONS_PER_PACK}
          aria-valuetext={`${completedCount} completions, ${COMPLETIONS_PER_PACK} per pack`}
          className="relative h-6 rounded-full bg-zinc-700"
        >
          <div
            className="h-full rounded-full bg-violet-600"
            style={{ width: `${(progress / COMPLETIONS_PER_PACK) * 100}%` }}
          />
          <span className="absolute inset-0 grid place-items-center text-[10px] font-medium">
            {completedCount} / {COMPLETIONS_PER_PACK}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            className="rounded-lg border border-zinc-600 px-3 py-2 text-sm"
          >
            Choose Pack
          </Button>
          <Button className="rounded-lg px-3 py-2 text-sm font-medium">
            Open Pack
          </Button>
        </div>
      </div>
    </section>
  );
}
