"use client";

import { useState } from "react";

export interface AvatarProps {
  name: string | null | undefined;
  image: string | null | undefined;
  className?: string;
}

export function getInitials(name: string | null | undefined): string {
  const initials = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "U";
}

export function Avatar({ name, image, className = "" }: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const sizeClass = className || "size-9";

  if (image && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt={name ?? "User"}
        className={`${sizeClass} shrink-0 rounded-full object-cover`}
        onError={() => setImageFailed(true)}
        src={image}
      />
    );
  }

  return (
    <span
      aria-label={name ?? "User"}
      className={`grid ${sizeClass} shrink-0 place-items-center rounded-full bg-muted text-sm font-medium text-foreground`}
    >
      {getInitials(name)}
    </span>
  );
}
