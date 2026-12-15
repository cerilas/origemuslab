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
        <span className="sci-code">SYSTEM // DIAGNOSTIC</span>
        <h1 className="section-title">
          Bir bağlantı veya sunucu hatası oluştu
        </h1>
        <p className="body-text">
          Sayfa yüklenirken sunucu tarafında geçici bir hata meydana geldi.
          Veritabanı bağlantısı veya ortam değişkenleri kontrol edilebilir.
        </p>
        {error?.digest && (
          <div className="callout-note mono" style={{ fontSize: "12px", margin: 0 }}>
            ERROR DIGEST: <strong>{error.digest}</strong>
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
          <Link href="/api/health" className="btn btn-sm">
            Veritabanı Durumunu Kontrol Et (/api/health)
          </Link>
        </div>
      </div>
    </div>
  );
}
