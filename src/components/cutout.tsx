"use client";

import { useId } from "react";
import { OUTLINE_WIDTH, outlineBox, outlinePath, type Outline } from "@/planners/anual/pieces";
import { PhotoMissing, usePhoto } from "./photo";

const BORDER = 0.05;

/** Um sticker: a foto inteira continua na pasta, e aqui só aparece o que está dentro do contorno, com borda branca. */
export function Cutout({ image, outline, alt }: { image: string; outline: Outline; alt: string }) {
  const url = usePhoto(image);
  const clip = useId();
  if (url === undefined) return null;
  if (!url) return <PhotoMissing alt={alt} />;
  const box = outlineBox(outline.points);
  const border = Math.max(box.width, box.height) * BORDER;
  const path = outlinePath(outline.points);
  return (
    <svg className="cutout" viewBox={`${box.x - border} ${box.y - border} ${box.width + border * 2} ${box.height + border * 2}`} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <clipPath id={clip}><path d={path} /></clipPath>
      <path d={path} fill="#fff" stroke="#fff" strokeWidth={border * 2} strokeLinejoin="round" />
      <image href={url} width={OUTLINE_WIDTH} height={outline.height} preserveAspectRatio="none" clipPath={`url(#${clip})`} />
    </svg>
  );
}
