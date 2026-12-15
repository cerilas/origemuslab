"use client";

import React from "react";

export function OrigemusLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="origemus-logo-mark"
    >
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="8"
        fill="var(--logo-bg)"
        stroke="var(--accent)"
        strokeWidth="1.6"
      />
      <path
        d="M14.5 4.5V35.5M25.5 4.5V35.5M4.5 14.5H35.5M4.5 25.5H35.5"
        stroke="var(--logo-grid)"
        strokeWidth="1.15"
      />
      <path
        d="M10 29L18.5 20.5H23L29.5 11.5"
        stroke="var(--text-primary)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.2 11H30V15.8"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="29" r="2.3" fill="var(--accent)" />
      <circle cx="18.5" cy="20.5" r="2" fill="var(--text-primary)" />
    </svg>
  );
}
