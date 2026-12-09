import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import type { Pack } from "../types/card";
import { CardArt } from "./CardArt";
import { Modal } from "./Modal";
import { SetLogo } from "./SetLogo";

type PackOpeningDialogProps = {
  pack: Pack;
  onClose: () => void;
};

export function PackOpeningDialog({ pack, onClose }: PackOpeningDialogProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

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
        <div className="h-16 w-28 text-center sm:h-20 sm:w-56">
          <SetLogo name={pack.setName} logo={pack.logo} />
        </div>
      }
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />
      <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3">
        {pack.cards.map((card, index) => (
          <CardArt key={index} card={card} />
        ))}
      </div>
    </Modal>
  );
}
