"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ClipboardList,
  PhoneCall,
  Plus,
  Ruler,
  Trash2,
  X,
} from "lucide-react";
import { PRICING_UI } from "@/dictionaries/public-pricing";
import type { PriceCategory, PriceItem } from "@/lib/pricingSchema";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import ConsultationModal from "@/components/ConsultationModal";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";

interface PricingCatalogBuilderProps {
  categories: PriceCategory[];
}

const ACCENT_STYLES: Record<
  PriceCategory["accent"],
  { badge: string; border: string }
> = {
  orange: {
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    border: "border-t-orange-500",
  },
  blue: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    border: "border-t-blue-500",
  },
  violet: {
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    border: "border-t-violet-500",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-t-emerald-500",
  },
};

export default function PricingCatalogBuilder({
  categories,
}: PricingCatalogBuilderProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [needsMeasure, setNeedsMeasure] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEstimatePanelVisible, setIsEstimatePanelVisible] = useState(false);
  const estimatePanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = estimatePanelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsEstimatePanelVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const itemsById = useMemo(() => {
    const map = new Map<string, PriceItem>();
    for (const cat of categories) {
      for (const item of cat.items) {
        map.set(item.id, item);
      }
    }
    return map;
  }, [categories]);

  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => itemsById.get(id))
        .filter((item): item is PriceItem => Boolean(item)),
    [selectedIds, itemsById]
  );

  const toggleItem = (id: string) => {
    triggerHaptic("light");
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearSelection = () => {
    triggerHaptic("light");
    setSelectedIds([]);
  };

  const buildRequestText = () => {
    const lines: string[] = [
      "Здравствуйте! Нужен точный расчёт сметы (ADLight):",
    ];

    if (selectedItems.length > 0) {
      lines.push("Выбранные позиции:");
      selectedItems.forEach((item, index) => {
        lines.push(
          `${index + 1}. ${item.name} (${item.priceFormatted} ${item.unit})`
        );
      });
    } else {
      lines.push("Нужна консультация по подбору и расчёту вывески.");
    }

    if (comment.trim()) {
      lines.push(`Комментарий/размеры: ${comment.trim()}`);
    }

    if (needsMeasure) {
      lines.push("Нужен бесплатный выезд замерщика по Астане.");
    }

    return lines.join("\n");
  };

  const requestText = buildRequestText();

  const scrollToEstimatePanel = () => {
    triggerHaptic("light");
    estimatePanelRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      {/* Быстрые якоря по категориям */}
      <nav
        aria-label="Категории прайс-листа"
        className="mb-8 flex flex-wrap gap-2"
      >
        {categories.map((cat) => (
          <a
            key={cat.id}
            href={`#${cat.id}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 shadow-xs transition-colors hover:border-orange-300 hover:text-orange-600 sm:text-sm"
          >
            <span>{cat.title}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
              {cat.items.length}
            </span>
          </a>
        ))}
      </nav>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_370px]">
        {/* Левая колонка: SEO/AI-таблицы прайса */}
        <div className="space-y-8">
          {categories.map((category) => {
            const accent = ACCENT_STYLES[category.accent];
            return (
              <section
                key={category.id}
                id={category.id}
                aria-labelledby={`${category.id}-heading`}
                className={cn(
                  "scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 border-t-4 bg-white shadow-sm",
                  accent.border
                )}
              >
                <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2
                      id={`${category.id}-heading`}
                      className="text-lg font-black tracking-tight text-slate-950 sm:text-xl"
                    >
                      {category.title}
                    </h2>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
                        accent.badge
                      )}
                    >
                      {category.items.length} поз.
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                    {category.subtitle}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">
                      {category.title} — {category.subtitle}
                    </caption>
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-black uppercase tracking-wider text-slate-500">
                        <th scope="col" className="px-4 py-3 sm:px-7">
                          {PRICING_UI.tableHeaders.service}
                        </th>
                        <th
                          scope="col"
                          className="hidden whitespace-nowrap px-4 py-3 sm:table-cell"
                        >
                          {PRICING_UI.tableHeaders.leadTime}
                        </th>
                        <th scope="col" className="whitespace-nowrap px-3 py-3 sm:px-4">
                          {PRICING_UI.tableHeaders.price}
                        </th>
                        <th
                          scope="col"
                          className="whitespace-nowrap px-4 py-3 text-right sm:px-7"
                        >
                          {PRICING_UI.tableHeaders.action}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {category.items.map((item) => {
                        const isSelected = selectedIds.includes(item.id);
                        return (
                          <tr
                            key={item.id}
                            className={cn(
                              "transition-colors duration-150",
                              isSelected
                                ? "bg-orange-50/50"
                                : "hover:bg-slate-50/70"
                            )}
                          >
                            <td className="px-4 py-4 align-top sm:px-7">
                              <div className="text-sm font-extrabold text-slate-900 sm:text-base">
                                {item.href ? (
                                  <Link
                                    href={item.href}
                                    className="inline-flex items-center gap-1 transition-colors hover:text-orange-600"
                                  >
                                    <span>{item.name}</span>
                                    <ArrowUpRight
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                                    />
                                  </Link>
                                ) : (
                                  item.name
                                )}
                              </div>
                              <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-600">
                                {item.description}
                              </p>
                              <span className="mt-1 inline-block text-[11px] font-bold text-slate-500 sm:hidden">
                                Срок: {item.leadTime}
                              </span>
                            </td>

                            <td className="hidden whitespace-nowrap px-4 py-4 align-top text-xs font-bold text-slate-600 sm:table-cell">
                              {item.leadTime}
                            </td>

                            <td className="whitespace-nowrap px-3 py-4 align-top sm:px-4">
                              <div className="text-sm font-black text-slate-950 sm:text-base">
                                {item.priceFormatted}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-500">
                                {item.unit}
                              </div>
                              {item.badge && (
                                <span className="mt-1 inline-block rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                                  {item.badge}
                                </span>
                              )}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-right align-top sm:px-7">
                              <button
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggleItem(item.id)}
                                className={cn(
                                  "inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:gap-1.5 sm:px-3",
                                  isSelected
                                    ? "border-orange-600 bg-orange-600 text-white shadow-xs"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-600"
                                )}
                              >
                                {isSelected ? (
                                  <>
                                    <Check
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5"
                                    />
                                    <span>В смете</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5"
                                    />
                                    <span>В смету</span>
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>

        {/* Правая колонка: Сборщик сметы */}
        <aside
          ref={estimatePanelRef}
          id="estimate-panel"
          aria-label={PRICING_UI.builder.title}
          className="scroll-mt-24 rounded-3xl border border-slate-200 border-t-4 border-t-orange-500 bg-white p-6 shadow-lg shadow-slate-900/5 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <ClipboardList aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-950">
                  {PRICING_UI.builder.title}
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Выбрано позиций: {selectedItems.length}
                </p>
              </div>
            </div>

            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{PRICING_UI.builder.clearBtn}</span>
              </button>
            )}
          </div>

          {selectedItems.length === 0 ? (
            <div className="my-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
              <p className="text-sm font-extrabold text-slate-800">
                {PRICING_UI.builder.emptyTitle}
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">
                {PRICING_UI.builder.emptyDesc}
              </p>
            </div>
          ) : (
            <ul className="my-4 max-h-60 space-y-2 overflow-y-auto pr-1">
              {selectedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {item.priceFormatted} {item.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Удалить ${item.name} из сметы`}
                    onClick={() => toggleItem(item.id)}
                    className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Комментарий / размеры */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="estimate-comment"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                {PRICING_UI.builder.commentLabel}
              </label>
              <textarea
                id="estimate-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={PRICING_UI.builder.commentPlaceholder}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2.5">
              <input
                type="checkbox"
                checked={needsMeasure}
                onChange={(e) => setNeedsMeasure(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              <Ruler aria-hidden="true" className="h-4 w-4 shrink-0 text-orange-500" />
              <span className="text-xs font-bold text-slate-700">
                {PRICING_UI.builder.measureLabel}
              </span>
            </label>
          </div>

          <p className="mt-4 text-xs font-semibold leading-relaxed text-slate-600">
            {PRICING_UI.builder.disclaimer}
          </p>

          <div className="mt-4 space-y-2.5">
            <TrackedWhatsAppButton
              label={PRICING_UI.builder.whatsappBtn}
              message={requestText}
              source={PRICING_UI.builder.source}
              className="min-h-0 w-full rounded-xl bg-[#25D366] px-4 py-3.5 text-sm font-extrabold shadow-sm shadow-[#25D366]/20 hover:bg-[#1ebe5d]"
            />

            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setIsModalOpen(true);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-extrabold text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              <PhoneCall aria-hidden="true" className="h-4 w-4 text-orange-500" />
              <span>{PRICING_UI.builder.modalBtn}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Мобильный sticky-бар (скрывается, когда #estimate-panel уже на экране) */}
      {!isEstimatePanelVisible && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] lg:hidden">
          <div className="container mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-black text-slate-900">
                {selectedItems.length > 0
                  ? `Выбрано позиций: ${selectedItems.length}`
                  : "Нужен точный расчёт?"}
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500">
                Смета от инженера за 15 минут
              </p>
            </div>

            {selectedItems.length > 0 ? (
              <button
                type="button"
                onClick={scrollToEstimatePanel}
                className="shrink-0 cursor-pointer rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-orange-700"
              >
                Перейти к смете
              </button>
            ) : (
              <TrackedWhatsAppButton
                label="WhatsApp"
                message={requestText}
                source={PRICING_UI.builder.source}
                className="min-h-0 shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold shadow-sm"
              />
            )}
          </div>
        </div>
      )}

      <ConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        source={PRICING_UI.builder.source}
        title={PRICING_UI.builder.modalTitle}
        subtitle={PRICING_UI.builder.modalSubtitle}
        buttonText={PRICING_UI.builder.modalButton}
        customMessage={requestText}
      />
    </>
  );
}
