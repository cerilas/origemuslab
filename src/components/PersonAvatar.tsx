"use client";

import React, { useState } from "react";
import { Building2 } from "lucide-react";

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(Assist\.?\s*Prof\.?|Dr\.?|Öğr\.?\s*Üyesi|MSc|PhD)\b/gi, "")
    .replace(/[,·]/g, " ")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function PersonAvatar({
  src,
  alt,
  name,
  className = "person-avatar",
  style,
  isOrg = false,
}: {
  src?: string;
  alt: string;
  name: string;
  className?: string;
  style?: React.CSSProperties;
  isOrg?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={`${className} person-monogram`}
      style={style}
      aria-label={alt}
      title={alt}
    >
      {isOrg ? <Building2 size={22} /> : <span>{getInitials(name)}</span>}
    </div>
  );
}
