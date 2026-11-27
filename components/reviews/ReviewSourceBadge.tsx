import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { MapSourceIcon } from "@/components/ui/MapSourceIcon";

export type ReviewSourceType = "2GIS" | "Yandex" | "Google" | "WhatsApp" | string;

interface ReviewSourceBadgeProps {
  source: ReviewSourceType;
  sourceUrl?: string | null;
}

function SourceLogo({ source }: { source: string }) {
  const brandIcon = <MapSourceIcon source={source} />;
  const key = source.toLowerCase();

  if (key.includes("2gis") || key.includes("гис") || key.includes("yandex") || key.includes("яндекс") || key.includes("google")) {
    return brandIcon;
  }

  if (key.includes("whatsapp")) {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#25D366" />
        <path
          fill="#fff"
          d="M15.8 13.7c-.2-.1-1.2-.6-1.4-.7-.2-.1-.3-.1-.5.1-.1.2-.5.7-.6.8-.1.1-.2.1-.4 0-.2-.1-.8-.3-1.6-1-.6-.5-1-1.2-1.1-1.4-.1-.2 0-.3.1-.4.1-.1.2-.2.3-.4.1-.1.1-.2.2-.3.1-.1 0-.2 0-.3 0-.1-.5-1.1-.6-1.5-.2-.4-.3-.3-.5-.3h-.4c-.1 0-.4.1-.6.3-.2.2-.8.7-.8 1.8s.8 2.1.9 2.3c.1.1 1.6 2.4 3.8 3.3.5.2.9.4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.2-.5 1.4-1 .2-.5.2-.9.1-1-.1-.1-.2-.1-.4-.2z"
        />
      </svg>
    );
  }

  return null;
}

function getSourceStyle(source: string): { label: string; badgeClass: string } {
  const key = source.toLowerCase();
  if (key.includes("2gis") || key.includes("гис")) {
    return {
      label: "2ГИС",
      badgeClass: "bg-emerald-50 border-emerald-200/80 text-emerald-800 hover:bg-emerald-100",
    };
  }
  if (key.includes("yandex") || key.includes("яндекс")) {
    return {
      label: "Яндекс",
      badgeClass: "bg-red-50 border-red-200/80 text-red-700 hover:bg-red-100",
    };
  }
  if (key.includes("google")) {
    return {
      label: "Google",
      badgeClass: "bg-blue-50 border-blue-200/80 text-blue-800 hover:bg-blue-100",
    };
  }
  if (key.includes("whatsapp")) {
    return {
      label: "WhatsApp",
      badgeClass: "bg-green-50 border-green-200/80 text-green-800 hover:bg-green-100",
    };
  }
  return {
    label: source,
    badgeClass: "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200",
  };
}

export default function ReviewSourceBadge({
  source,
  sourceUrl,
}: ReviewSourceBadgeProps) {
  const { label, badgeClass } = getSourceStyle(source);

  const content = (
    <>
      <SourceLogo source={source} />
      <span>{label}</span>
      {sourceUrl && <ExternalLink aria-hidden="true" className="w-3 h-3 opacity-70" />}
    </>
  );

  const baseClass = cn(
    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold transition-colors",
    badgeClass
  );

  if (sourceUrl) {
    return (
      <a
        href={sourceUrl}
        target="_blank"
        rel="nofollow noopener noreferrer"
        draggable={false}
        className={baseClass}
        aria-label={`Открыть оригинал отзыва на ${label}`}
      >
        {content}
      </a>
    );
  }

  return <span className={baseClass}>{content}</span>;
}
