import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { IconX } from "@tabler/icons-react";
import { Button } from "../Button";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "default" | "wide";
  descriptionId?: string;
  headerContent?: ReactNode;
};

export function Modal({
  title,
  onClose,
  children,
  size = "default",
  descriptionId,
  headerContent,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={onClose}
      className={`m-auto w-[calc(100%-2rem)] rounded-3xl border-4 border-gold bg-linear-to-b/srgb from-panel to-panel-end p-4 text-ink shadow-panel backdrop:bg-dark/76 ${size === "wide" ? "max-w-3xl" : "max-w-sm"}`}
    >
      <header
        className={
          headerContent
            ? "grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_1fr] items-center gap-x-3"
            : "flex items-center justify-between gap-3"
        }
      >
        <h2 id={titleId} className="text-xl font-semibold text-ink">
          {title}
        </h2>
        {headerContent && <div className="row-span-2">{headerContent}</div>}
        <Button
          type="button"
          variant="destructive"
          className="justify-self-end p-2"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <IconX size={20} stroke={3} viewBox="4 4 16 16" aria-hidden="true" />
        </Button>
      </header>
      {children}
    </dialog>
  );
}
