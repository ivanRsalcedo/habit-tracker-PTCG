import { useEffect, useState } from "react";
import { IconStack2 } from "@tabler/icons-react";
import { Button } from "./Button";
import { useHabits } from "../context/useHabits";
import {
  COMPLETIONS_PER_PACK,
  createPack,
  getLevel,
} from "../utils/rewards";
import { getCatalog, loadWithRetry } from "../card-api";
import type { CardCatalog, CardSetBrief, Pack } from "../types/card";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { ChoosePackDialog } from "./ChoosePackDialog";
import { PackOpeningDialog } from "./PackOpeningDialog";
import { CollectionDialog } from "./CollectionDialog";
import { SetLogo } from "./SetLogo";

export function RewardsPanel() {
  const { remainingCompletions, collectedCards, claimPack } = useHabits();
  const collectedCount = collectedCards.length;
  const [selectedId, setSelectedId] = useLocalStorage("HabitPreferredPack", "base1");
  const [catalog, setCatalog] = useState<CardCatalog | null>(null);
  const [openedPack, setOpenedPack] = useState<Pack | null>(null);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const progress = Math.min(remainingCompletions, COMPLETIONS_PER_PACK);
  const selectedSet =
    catalog?.sets.find((set) => set.id === selectedId) ?? catalog?.sets[0];

  useEffect(() => {
    return loadWithRetry(getCatalog, setCatalog);
  }, []);

  function chooseSet(set: CardSetBrief) {
    setSelectedId(set.id);
    setChooserOpen(false);
  }

  function openPack() {
    if (!selectedSet) return;
    const pack = createPack(selectedSet);
    claimPack(pack);
    setOpenedPack(pack);
  }

  return (
    <section
      aria-label="Card rewards"
      className="grid gap-4 rounded-lg border-2 border-dark bg-linear-to-b/srgb from-panel to-panel-end p-4 shadow-panel sm:grid-cols-2 sm:gap-5"
    >
      <div className="flex items-center justify-center sm:border-r sm:border-page sm:pr-5">
        <div className="flex w-full max-w-64 items-center justify-center h-28">
          {!selectedSet ? (
            <span role="status">Loading pack…</span>
          ) : (
            <SetLogo
              key={selectedSet.id}
              name={selectedSet.name}
              logo={selectedSet.logo}
            />
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-2xl font-semibold text-gold sm:text-3xl">
            <span className="text-muted">Lv.</span> {getLevel(collectedCount)}
          </span>
          <Button
            variant="secondary"
            className="flex items-center gap-2 px-3 py-2 text-ink"
            onClick={() => setCollectionOpen(true)}
            aria-label={`Collection, ${collectedCount} cards`}
            title="Collection"
          >
            <IconStack2 size={20} aria-hidden="true" />
            <span className="text-xs font-medium sm:text-sm">
              {collectedCount} /{" "}
              {catalog ? catalog.cardCount.toLocaleString() : "…"}
            </span>
          </Button>
        </div>
        <div
          role="progressbar"
          aria-label="Habit completions toward a pack"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={COMPLETIONS_PER_PACK}
          aria-valuetext={`${remainingCompletions} completions, ${COMPLETIONS_PER_PACK} per pack`}
          className="relative h-7 overflow-hidden rounded-full border-2 border-dark bg-linear-to-b/srgb from-dark to-[#133958] to-[67%] [-webkit-text-stroke:2px_var(--color-dark)] [paint-order:stroke_fill]"
        >
          <div
            className="h-full bg-linear-to-b/srgb from-gold to-[#B46C0E]"
            style={{ width: `${(progress / COMPLETIONS_PER_PACK) * 100}%` }}
          />
          <span className="absolute inset-0 grid place-items-center text-xs font-bold">
            {remainingCompletions} / {COMPLETIONS_PER_PACK}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            className="px-3 py-2 text-sm"
            onClick={() => setChooserOpen(true)}
          >
            Choose Pack
          </Button>
          <Button
            className="px-3 py-2 text-sm font-medium"
            disabled={
              !selectedSet || remainingCompletions < COMPLETIONS_PER_PACK
            }
            onClick={openPack}
          >
            Open Pack
          </Button>
        </div>
      </div>
      {chooserOpen && (
        <ChoosePackDialog
          sets={catalog?.sets ?? null}
          selectedId={selectedSet?.id ?? selectedId}
          onChoose={chooseSet}
          onClose={() => setChooserOpen(false)}
        />
      )}
      {openedPack && (
        <PackOpeningDialog
          pack={openedPack}
          onClose={() => setOpenedPack(null)}
        />
      )}
      {collectionOpen && (
        <CollectionDialog
          cards={collectedCards}
          onClose={() => setCollectionOpen(false)}
        />
      )}
    </section>
  );
}
