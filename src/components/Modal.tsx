import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "default" | "wide";
  descriptionId?: string;
};

export function Modal({
  title,
  onClose,
  children,
  size = "default",
  descriptionId,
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
      className={`m-auto w-[calc(100%-2rem)] rounded-xl bg-zinc-800 p-4 text-zinc-100 backdrop:bg-black/60 backdrop:backdrop-blur-sm ${size === "wide" ? "max-w-3xl" : "max-w-sm"}`}
    >
      <h2 id={titleId} className="text-xl font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
