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
        "min-w-0 rounded-lg outline-none focus:ring-2 focus:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-30",
        getVariantStyles(variant),
        className,
      )}
    />
  );
}

function getVariantStyles(variant: Variant) {
  switch (variant) {
    case "default":
      return "bg-zinc-800 px-4 py-2";
    case "inline":
      return "truncate rounded border border-transparent bg-transparent px-1 py-1 font-medium hover:border-zinc-600 focus:border-violet-400 focus:bg-zinc-700";
    default:
      throw new Error(`Invalid variant: ${variant satisfies never}`);
  }
}
