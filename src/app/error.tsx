"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function GlobalSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application segment error:", error);
  }, [error]);

  return (
    <div className="container" style={{ paddingBlock: "64px" }}>
      <div
        className="sci-card"
        style={{ maxWidth: "620px", marginInline: "auto", display: "grid", gap: "14px" }}
      >
        <h1 className="section-title">Bir sorun oluştu</h1>
        <p className="body-text">
          Sayfa yüklenirken geçici bir sorun meydana geldi. Lütfen tekrar
          deneyin.
        </p>
        {error?.digest && (
          <div className="callout-note mono" style={{ fontSize: "12px", margin: 0 }}>
            Referans kodu: <strong>{error.digest}</strong>
          </div>
        )}
        <div className="meta-row">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => reset()}
          >
            Tekrar Dene
          </button>
          <Link href="/" className="btn btn-sm">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
