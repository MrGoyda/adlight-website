"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/lib/faqSchema";

interface FaqAccordionItemProps {
  item: FaqItem;
  itemId: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function FaqAccordionItem({
  item,
  itemId,
  isOpen,
  onToggle,
}: FaqAccordionItemProps) {
  const buttonId = `${itemId}-trigger`;
  const panelId = `${itemId}-panel`;

  return (
    <div
      id={item.id}
      className={cn(
        "group scroll-mt-24 rounded-2xl border transition-[border-color,box-shadow] duration-200",
        isOpen
          ? "border-orange-500/25 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.03)]"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.02)]"
      )}
    >
      <h3 className="m-0">
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="flex w-full cursor-pointer items-center justify-between rounded-2xl p-6 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 focus-visible:ring-offset-2 md:p-7"
        >
          <span
            className={cn(
              "pr-4 text-base font-extrabold leading-snug tracking-tight transition-colors duration-200 sm:text-lg",
              isOpen
                ? "text-orange-600"
                : "text-slate-900 group-hover:text-orange-600"
            )}
          >
            {item.q}
          </span>

          <span
            aria-hidden="true"
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200",
              isOpen
                ? "rotate-180 border-transparent bg-orange-600 text-white shadow-md shadow-orange-600/15"
                : "border-slate-200 bg-slate-50 text-slate-500 group-hover:border-slate-300 group-hover:text-slate-700"
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          isOpen
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 px-6 pb-6 pt-4 text-sm font-medium leading-relaxed text-slate-600 sm:text-base md:px-7 md:pb-7">
            <p>{item.a}</p>

            {item.link && (
              <div className="mt-4">
                <Link
                  href={item.link.href}
                  tabIndex={isOpen ? 0 : -1}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 transition-colors hover:text-orange-700"
                >
                  {item.link.label}
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
