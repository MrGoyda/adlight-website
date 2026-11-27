"use client";

import { useState, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  CATALOG_SERVICES,
  CatalogServiceGroup,
  SERVICES_HUB_DICT,
} from "@/dictionaries/services/catalog-services";
import { cn } from "@/lib/utils";
import { triggerHaptic } from "@/lib/haptics";
import { buildOfferCatalogJsonLd } from "@/lib/servicesSchema";
import ServiceTabIcon from "@/components/services/hub/ServiceTabIcon";
import ServiceHubCard from "@/components/services/hub/ServiceHubCard";

interface DynamicServicesHubProps {
  defaultTab?: string;
  groups?: CatalogServiceGroup[];
  badge?: string;
  titleLead?: string;
  titleAccent?: string;
  fallbackSubtitle?: string;
  className?: string;
}

export default function DynamicServicesHub({
  defaultTab = "facade",
  groups = CATALOG_SERVICES,
  badge = SERVICES_HUB_DICT.badge,
  titleLead = SERVICES_HUB_DICT.titleLead,
  titleAccent = SERVICES_HUB_DICT.titleAccent,
  fallbackSubtitle = SERVICES_HUB_DICT.subtitle,
  className,
}: DynamicServicesHubProps) {
  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const clickStartCoords = useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    clickStartCoords.current = { x: e.screenX, y: e.screenY };
  }, []);

  const handleCardClick = useCallback((e: React.MouseEvent) => {
    const distanceX = Math.abs(e.screenX - clickStartCoords.current.x);
    const distanceY = Math.abs(e.screenY - clickStartCoords.current.y);
    if (distanceX > 10 || distanceY > 10) {
      e.preventDefault();
    } else {
      triggerHaptic("light");
    }
  }, []);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeTab) || groups[0],
    [groups, activeTab]
  );

  const offerCatalogJsonLd = useMemo(
    () => buildOfferCatalogJsonLd(groups, SERVICES_HUB_DICT.catalogName),
    [groups]
  );

  if (!activeGroup) return null;

  return (
    <section
      id="dynamic-services-hub-section"
      className={cn(
        "relative py-14 lg:py-20 bg-white text-slate-900 overflow-x-clip border-b border-slate-200/80",
        className
      )}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerCatalogJsonLd) }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Шапка + Табы */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-8 lg:mb-10">
          <div className="max-w-2xl text-left space-y-2.5">
            <span className="inline-block px-3 py-1 text-[11px] font-black uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200/60 rounded-full">
              {badge}
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-[1.1]">
              {titleLead}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                {titleAccent}
              </span>
            </h2>
            <p
              key={`sub-${activeGroup.id}`}
              className="animate-tab-panel text-slate-600 text-sm sm:text-base leading-relaxed font-medium"
            >
              {activeGroup.seoSubtitle || fallbackSubtitle}
            </p>
          </div>

          {groups.length > 1 && (
            <div className="w-full xl:w-auto shrink-0">
              <div
                role="tablist"
                aria-label="Категории услуг"
                className="flex sm:inline-flex overflow-x-auto sm:overflow-visible hide-scrollbar -mx-4 px-4 sm:mx-0 sm:p-1.5 sm:bg-slate-100/90 sm:rounded-2xl sm:border sm:border-slate-200/70 gap-2 sm:gap-1.5 pb-1 sm:pb-1.5"
              >
                {groups.map((group) => {
                  const isActive = activeTab === group.id;
                  return (
                    <button
                      key={group.id}
                      id={`services-tab-${group.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`services-panel-${group.id}`}
                      onClick={(e) => {
                        triggerHaptic("light");
                        setActiveTab(group.id);
                        e.currentTarget.scrollIntoView({
                          behavior: "smooth",
                          inline: "center",
                          block: "nearest",
                        });
                      }}
                      className={cn(
                        "group shrink-0 whitespace-nowrap flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer border",
                        isActive
                          ? "bg-white text-slate-950 shadow-sm border-orange-500/40 sm:border-slate-200/80 sm:scale-[1.01]"
                          : "bg-slate-100/90 sm:bg-transparent border-slate-200/70 sm:border-transparent text-slate-600 sm:text-slate-500 hover:text-slate-900 hover:bg-white/60"
                      )}
                    >
                      <ServiceTabIcon id={group.id} active={isActive} />
                      <span>{group.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Активная панель услуг */}
        <div
          key={activeGroup.id}
          id={`services-panel-${activeGroup.id}`}
          role="tabpanel"
          aria-labelledby={`services-tab-${activeGroup.id}`}
          className="animate-tab-panel overflow-x-auto sm:overflow-x-visible pb-4 sm:pb-0 hide-scrollbar -mx-4 sm:mx-0"
        >
          <ul className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 snap-x snap-mandatory px-4 sm:px-0 w-max sm:w-full items-stretch">
            {activeGroup.items.map((item) => (
              <ServiceHubCard
                key={`${activeGroup.id}-${item.link}`}
                item={item}
                onMouseDown={handleMouseDown}
                onClick={handleCardClick}
              />
            ))}
          </ul>
        </div>

        {/* Семантический индекс остальных категорий для 100% краулинга */}
        <div className="sr-only">
          {groups
            .filter((g) => g.id !== activeTab)
            .map((group) => (
              <div key={`seo-${group.id}`}>
                <h3>{group.category} в Астане — ADLight</h3>
                <p>{group.seoSubtitle}</p>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.link}>
                      <Link href={item.link}>
                        {item.title} ({item.price}) — {item.description}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
