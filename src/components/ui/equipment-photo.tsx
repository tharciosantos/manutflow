"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

type EquipmentPhotoProps = {
  src: string;
  alt: string;
  className: string;
};

export function EquipmentPhoto({ src, alt, className }: EquipmentPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = failedSrc === src;

  if (hasError) {
    return (
      <span
        role="img"
        aria-label={`${alt} (imagem indisponível)`}
        className={`${className} inline-flex items-center justify-center bg-surface-subtle text-muted`}
      >
        <ImageOff aria-hidden="true" className="h-1/2 w-1/2" />
      </span>
    );
  }

  // next/image não é adequado aqui: src pode ser blob: local ou um host Supabase definido por ambiente.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} onError={() => setFailedSrc(src)} />;
}
