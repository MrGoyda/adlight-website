import React from "react";
import { cn } from "@/lib/utils";

interface IconSvgProps {
  className?: string;
}

const FacadeIcon = ({ className }: IconSvgProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="5" width="18" height="10" rx="2" />
    <path d="M7 10h2.5l1.5-2.5L12.5 12l1.5-2h3" />
    <path d="M6 19h12" />
    <path d="M8 15v4M16 15v4" />
  </svg>
);

const InteriorIcon = ({ className }: IconSvgProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3v3" />
    <path d="M5.6 5.6l2.1 2.1" />
    <path d="M18.4 5.6l-2.1 2.1" />
    <path d="M7 14a5 5 0 1 1 10 0c0 2-1.5 3-2 4.5H9c-.5-1.5-2-2.5-2-4.5z" />
    <path d="M9.5 21h5" />
  </svg>
);

const ScaleIcon = ({ className }: IconSvgProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 21V9l8-4 8 4v12" />
    <path d="M7 5V3h10v2" />
    <path d="M9 12h6M9 16h6" />
    <path d="M2 21h20" />
  </svg>
);

const ServiceIcon = ({ className }: IconSvgProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M17 7h4v4" />
    <path d="M3 21h18" />
  </svg>
);

const TAB_ICON_MAP: Record<string, React.ComponentType<IconSvgProps>> = {
  facade: FacadeIcon,
  interior: InteriorIcon,
  scale: ScaleIcon,
  service: ServiceIcon,
};

export default function ServiceTabIcon({ id, active }: { id: string; active: boolean }) {
  const Icon = TAB_ICON_MAP[id] || ServiceIcon;
  return (
    <Icon
      className={cn(
        "w-4 h-4 shrink-0 transition-colors duration-200",
        active ? "text-orange-500" : "text-slate-400 group-hover:text-slate-600"
      )}
    />
  );
}
