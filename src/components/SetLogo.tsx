import { useState } from "react";

type SetLogoProps = {
  name: string;
  logo?: string;
};

export function SetLogo({ name, logo }: SetLogoProps) {
  const [failed, setFailed] = useState(false);

  return logo && !failed ? (
    <img
      loading="lazy"
      src={`${logo}.webp`}
      alt={name}
      className="size-full object-contain"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="min-w-0 break-words text-xl font-semibold">{name}</span>
  );
}
