import { useId } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

type DeleteHabitDialogProps = {
  habitName: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteHabitDialog({
  habitName,
  onClose,
  onConfirm,
}: DeleteHabitDialogProps) {
  const descriptionId = useId();

  return (
    <Modal title="Delete habit?" onClose={onClose} descriptionId={descriptionId}>
      <p id={descriptionId} className="mt-2 break-words">
        Delete &ldquo;{habitName}&rdquo; and its completion history? This can't be
        undone.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="destructive" onClick={onConfirm}>
          Delete habit
        </Button>
      </div>
    </Modal>
  );
}
