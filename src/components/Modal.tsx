import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { IconX } from "@tabler/icons-react";
import { Button } from "./Button";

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
      className={`m-auto w-[calc(100%-2rem)] rounded-xl bg-zinc-800 p-4 text-zinc-100 backdrop:bg-black/100 ${size === "wide" ? "max-w-3xl" : "max-w-sm"}`}
    >
      <header
        className={
          headerContent
            ? "grid grid-cols-[1fr_auto_1fr] items-start gap-3"
            : "flex items-start justify-between gap-3"
        }
      >
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        {headerContent}
        <Button
          type="button"
          variant="secondary"
          className="justify-self-end p-2"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <IconX size={20} aria-hidden="true" />
        </Button>
      </header>
      {children}
    </dialog>
  );
}
