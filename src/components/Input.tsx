import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "default" | "inline";

type InputProps = {
  variant?: Variant;
} & ComponentProps<"input">;

export function Input({ variant = "default", className, ...props }: InputProps) {
  return (
    <input
      {...props}
      className={twMerge(
        "min-w-0 rounded-lg border-2 border-dark outline-none focus:border-ink disabled:cursor-not-allowed disabled:opacity-40",
        getVariantStyles(variant),
        className,
      )}
    />
  );
}

function getVariantStyles(variant: Variant) {
  switch (variant) {
    case "default":
      return "bg-page/60 px-4 py-2 placeholder:text-muted";
    case "inline":
      return "truncate border-transparent bg-transparent px-1 py-1 font-medium hover:border-muted focus:bg-page";
    default:
      throw new Error(`Invalid variant: ${variant satisfies never}`);
  }
}
