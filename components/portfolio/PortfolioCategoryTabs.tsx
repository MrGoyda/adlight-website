"use client";

import { ProjectCategory } from "@/lib/projectsData";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export interface PortfolioCategoryOption {
  id: ProjectCategory | "all";
  label: string;
}

interface PortfolioCategoryTabsProps {
  categories: PortfolioCategoryOption[];
  activeCategory: ProjectCategory | "all";
  panelId: string;
  onSelect: (category: ProjectCategory | "all") => void;
}

export default function PortfolioCategoryTabs({
  categories,
  activeCategory,
  panelId,
  onSelect,
}: PortfolioCategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Фильтр проектов по категориям"
      className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
    >
      {categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            id={`portfolio-tab-${cat.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={panelId}
            onClick={() => {
              if (isActive) return;
              triggerHaptic("light");
              onSelect(cat.id);
            }}
            className={cn(
              "px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer shrink-0 border",
              isActive
                ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                : "bg-white text-slate-600 border-slate-200/80 hover:border-orange-300 hover:text-slate-950"
            )}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
