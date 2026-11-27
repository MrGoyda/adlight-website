import { MapSourceIcon } from "@/components/ui/MapSourceIcon";
import { COMMON_FOOTER_DICT } from "@/dictionaries/common";
import type { ContactLocation } from "@/lib/contactsSchema";
import { cn } from "@/lib/utils";

type MapRouteButtonsProps =
  | {
      variant: "footer";
      className?: string;
    }
  | {
      variant: "card";
      location: ContactLocation;
      labels: {
        gis: string;
        yandex?: string;
        google: string;
      };
      className?: string;
    };

/**
 * Единый компонент кнопок прокладывания маршрута (2GIS, Yandex, Google)
 * для карточки карты и футера без дублирования разметки и ссылок.
 */
export function MapRouteButtons(props: MapRouteButtonsProps) {
  if (props.variant === "footer") {
    return (
      <ul
        className={cn("grid grid-cols-3 gap-2", props.className)}
        aria-label={COMMON_FOOTER_DICT.routesAriaLabel}
      >
        {COMMON_FOOTER_DICT.routeLinks.map((item) => (
          <li key={item.id}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.ariaLabel}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-[11px] font-bold text-slate-700 shadow-xs transition-colors",
                item.hoverClass
              )}
            >
              <MapSourceIcon source={item.source} className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  const { location, labels, className } = props;
  const cardItems = [
    {
      id: "2gis",
      source: "2gis",
      label: labels.gis,
      href: location.gisUrl,
      ariaLabel: `Открыть ${location.title} в 2GIS`,
      styleClass:
        "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100/80",
    },
    {
      id: "yandex",
      source: "yandex",
      label: labels.yandex ?? "Яндекс",
      href: location.yandexUrl,
      ariaLabel: `Открыть ${location.title} в Яндекс Картах`,
      styleClass:
        "border-red-200/80 bg-red-50/50 text-red-800 hover:border-red-300 hover:bg-red-100/70",
    },
    {
      id: "google",
      source: "google",
      label: labels.google,
      href: location.googleUrl,
      ariaLabel: `Открыть ${location.title} в Google Картах`,
      styleClass:
        "border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100",
    },
  ];

  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {cardItems.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.ariaLabel}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-3 text-xs font-extrabold transition-colors",
            item.styleClass
          )}
        >
          <MapSourceIcon source={item.source} className="h-4 w-4" />
          <span>{item.label}</span>
        </a>
      ))}
    </div>
  );
}
