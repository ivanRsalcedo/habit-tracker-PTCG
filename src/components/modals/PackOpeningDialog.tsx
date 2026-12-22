import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import type { CardBrief, Pack } from "../../types/card";
import { CardArt } from "../CardArt";
import { CardDetail } from "../CardDetail";
import { Modal } from "./Modal";
import { SetLogo } from "../SetLogo";

type PackOpeningDialogProps = {
  pack: Pack;
  onClose: () => void;
};

export function PackOpeningDialog({ pack, onClose }: PackOpeningDialogProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<CardBrief | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const celebrate = confetti.create(canvas.current, {
      resize: true,
      disableForReducedMotion: true,
    });
    celebrate({
      scalar: 2,
      spread: 180,
      particleCount: 150,
      ticks: 150,
      origin: { x: 0.5, y: -0.1 },
      startVelocity: -45,
    });
    return () => celebrate.reset();
  }, []);

  return (
    <Modal
      title="Keep going!"
      size="wide"
      onClose={onClose}
      headerContent={
        selected ? undefined : (
          <div className="h-16 w-28 text-center sm:h-20 sm:w-56">
            <SetLogo name={pack.setName} logo={pack.logo} />
          </div>
        )
      }
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />
      {selected ? (
        <CardDetail card={selected} onBack={() => setSelected(null)} />
      ) : (
        <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3">
          {pack.cards.map((card, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Inspect ${card.name}`}
              className="cursor-pointer transition-transform duration-150 ease-out hover:scale-105"
              onClick={() => setSelected(card)}
            >
              <CardArt card={card} />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
