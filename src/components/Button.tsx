import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "secondary" | "destructive" | "ghost-destructive";

type ButtonProps = {
  variant?: Variant;
} & ComponentProps<"button">;

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={twMerge(
        `rounded-xl border-2 border-dark px-2 py-1 font-bold
         bg-linear-to-b/srgb to-[67%]
         [-webkit-text-stroke:2.5px_var(--color-dark)] [paint-order:stroke_fill]
         inset-ring inset-ring-white/45
         hover:enabled:brightness-120 active:enabled:brightness-90
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold
         disabled:opacity-55 disabled:grayscale disabled:cursor-not-allowed`,
        getVariantStyles(variant),
        className,
      )}
    />
  );
}

function getVariantStyles(variant: Variant) {
  switch (variant) {
    case "primary":
      return "from-action-light to-action";
    case "secondary":
      return `from-[#71acd3] to-[#123c65]
              aria-pressed:border-[var(--color-gold)] aria-pressed:shadow-[0_0_8px_2px_var(--color-gold)]`;
    case "destructive":
      return "from-[#d7857a] to-[#5f211c]";
    case "ghost-destructive":
      return `border-transparent bg-none text-[var(--color-muted)] inset-ring-0
              hover:enabled:border-dark hover:enabled:bg-linear-to-b/srgb
              hover:enabled:from-[#d7857a] hover:enabled:to-[#5f211c]`;

    default:
      throw new Error(`Invalid variant: ${variant satisfies never}`);
  }
}
