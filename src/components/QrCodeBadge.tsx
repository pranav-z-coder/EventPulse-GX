"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QrCodeBadgeProps {
  value: string;
  size?: number;
}

export function QrCodeBadge({ value, size = 164 }: QrCodeBadgeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 1,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      },
      () => {
        // rendered
      }
    );
  }, [value, size]);

  return (
    <div className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
      <canvas ref={canvasRef} width={size} height={size} />
    </div>
  );
}
