import { useState } from "react";
import type { CardSetBrief } from "../types/card";
import { Button } from "./Button";
import { Input } from "./Input";
import { Modal } from "./Modal";
import { SetLogo } from "./SetLogo";

type ChoosePackDialogProps = {
  sets: CardSetBrief[] | null;
  selectedId: string;
  onChoose: (set: CardSetBrief) => void;
  onClose: () => void;
};

export function ChoosePackDialog({
  sets,
  selectedId,
  onChoose,
  onClose,
}: ChoosePackDialogProps) {
  const [query, setQuery] = useState("");

  const matches = sets?.filter((set) =>
    set.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <Modal title="Choose Pack" size="wide" onClose={onClose}>
      <Input
        type="search"
        aria-label="Search packs"
        placeholder="Search packs…"
        className="mt-4 w-full"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!matches ? (
        <p role="status" className="mt-4">
          Loading packs…
        </p>
      ) : matches.length === 0 ? (
        <p className="mt-4">No matching packs.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {matches.map((set) => (
            <Button
              key={set.id}
              variant="secondary"
              className={`p-3 ${selectedId === set.id ? "ring-2 ring-violet-400" : ""}`}
              aria-label={`Choose ${set.name}`}
              aria-pressed={selectedId === set.id}
              onClick={() => onChoose(set)}
            >
              <div className="flex h-20 items-center justify-center">
                <SetLogo name={set.name} logo={set.logo} />
              </div>
            </Button>
          ))}
        </div>
      )}
    </Modal>
  );
}
