"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ModalOverlayProps {
  isVisible?: boolean;
  opacity?: number;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Единый оверлей (подложка) для бургер-меню, сторис и всех модальных окон.
 * Плотный тёмный оверлей slate-950/85 без тяжёлого backdrop-blur.
 */
export function ModalOverlay({
  isVisible = true,
  opacity,
  onClick,
  className,
  style,
}: ModalOverlayProps) {
  return (
    <div
      aria-hidden="true"
      onClick={onClick}
      style={{
        ...(opacity !== undefined ? { opacity } : {}),
        ...style,
      }}
      className={cn(
        "absolute inset-0 bg-slate-950/85 transition-opacity duration-300 ease-out",
        opacity === undefined && (isVisible ? "opacity-100" : "opacity-0"),
        onClick && "cursor-pointer",
        className
      )}
    />
  );
}
