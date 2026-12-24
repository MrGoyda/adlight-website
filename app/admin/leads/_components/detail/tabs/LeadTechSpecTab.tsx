"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  SIGN_TYPES, 
  MOUNTING_HEIGHTS, 
  FACADE_WALL_TYPES, 
  POWER_SUPPLY_OPTIONS, 
  APPROVAL_STATUSES 
} from "../../../_data/leadDetailDictionary";
import { LeadTechSpec, LeadConstructionItem, LeadFileItem } from "../../../_types/leadDetailTypes";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import CustomDropdown from "@/components/ui/CustomDropdown";
import { 
  Wrench, 
  ShieldCheck, 
  Zap, 
  Maximize, 
  Moon, 
  Layers, 
  ChevronDown, 
  Check, 
  Trash2,
  Plus,
  Hammer,
  ShoppingCart,
  Paperclip,
  Image as ImageIcon,
  Eye
} from "lucide-react";

type ConstructionSubTab = "specs" | "workshop" | "mounting";

interface LeadTechSpecTabProps {
  techSpec: LeadTechSpec;
  setTechSpec: (val: LeadTechSpec | ((prev: LeadTechSpec) => LeadTechSpec)) => void;
  onAutoSave?: (patch: { techSpec: LeadTechSpec }) => void;
  files?: LeadFileItem[];
  onOpenFile?: (file: LeadFileItem) => void;
}

// Защитный хелпер безопасного парсинга элементов тех-спецификации
function parseInitialItems(rawTechSpec: any): LeadConstructionItem[] {
  const techSpec: LeadTechSpec = typeof rawTechSpec === "string"
    ? (() => {
        try {
          return JSON.parse(rawTechSpec);
        } catch {
          return {};
        }
      })()
    : rawTechSpec || {};

  if (Array.isArray(techSpec.items) && techSpec.items.length > 0) {
    return techSpec.items;
  }

  if (Array.isArray(techSpec.signTypes) && techSpec.signTypes.length > 0) {
    return techSpec.signTypes.map((st, idx) => ({
      id: `legacy-${idx}-${st}`,
      signType: st,
      title: SIGN_TYPES.find((s) => s.id === st)?.label || "Конструкция",
      lengthMm: techSpec.lengthMm || (techSpec.lengthMeters ? Math.round(techSpec.lengthMeters * 1000) : null),
      heightMm: techSpec.heightMm || (techSpec.heightMeters ? Math.round(techSpec.heightMeters * 1000) : null),
      letterHeightMm: techSpec.letterHeightMm || (techSpec.letterHeightCm ? Math.round(techSpec.letterHeightCm * 10) : null),
      mountingHeight: techSpec.mountingHeight || null,
      facadeType: techSpec.facadeType || null,
      powerSupply: techSpec.powerSupply || null,
      approvalStatus: techSpec.approvalStatus || null,
      nightMountingOnly: techSpec.nightMountingOnly || false,
    }));
  }

  return [
    {
      id: "item-primary",
      signType: null,
      title: "Основная вывеска",
      lengthMm: null,
      heightMm: null,
      letterHeightMm: null,
      depthMm: null,
      mountingHeight: techSpec.mountingHeight || null,
      facadeType: techSpec.facadeType || null,
      powerSupply: techSpec.powerSupply || null,
      approvalStatus: techSpec.approvalStatus || null,
      nightMountingOnly: techSpec.nightMountingOnly || false,
      comment: null,
    },
  ];
}

export default function LeadTechSpecTab({ techSpec: rawTechSpec, setTechSpec, onAutoSave, files = [], onOpenFile }: LeadTechSpecTabProps) {
  // Локальный стейт конструкций для 60 FPS плавного ввода без задержек и лагов
  const [items, setItems] = useState<LeadConstructionItem[]>(() => parseInitialItems(rawTechSpec));

  // Состояние раскрытых карточек (ID конструкций, которые развернуты)
  const [expandedItemIds, setExpandedItemIds] = useState<string[]>(() => {
    const init = parseInitialItems(rawTechSpec);
    return init.length > 0 ? [init[0].id] : [];
  });

  // Активный мини-таб внутри каждой конструкции
  const [activeSubTabs, setActiveSubTabs] = useState<Record<string, ConstructionSubTab>>({});

  // Какая карточка сейчас выбирает тип конструкции (ID или null)
  const [openDropdownItemId, setOpenDropdownItemId] = useState<string | null>(null);

  // Ссылка на актуальные items для debounce-сохранения
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Формирование и сохранение итогового объекта тех-спецификации
  const buildTechSpecPayload = useCallback((currentItems: LeadConstructionItem[]): LeadTechSpec => {
    return {
      items: currentItems,
      signTypes: currentItems.map((i) => i.signType).filter(Boolean) as string[],
      lengthMm: currentItems[0]?.lengthMm || null,
      heightMm: currentItems[0]?.heightMm || null,
      letterHeightMm: currentItems[0]?.letterHeightMm || null,
      mountingHeight: currentItems[0]?.mountingHeight || null,
      facadeType: currentItems[0]?.facadeType || null,
      powerSupply: currentItems[0]?.powerSupply || null,
      approvalStatus: currentItems[0]?.approvalStatus || null,
      nightMountingOnly: currentItems[0]?.nightMountingOnly || false,
    };
  }, []);

  // Синхронизация с сервером (вызывается на onBlur или при дискретных действиях)
  const persistChanges = useCallback(
    (newItems: LeadConstructionItem[]) => {
      const updated = buildTechSpecPayload(newItems);
      setTechSpec(updated);
      onAutoSave?.({ techSpec: updated });
    },
    [buildTechSpecPayload, setTechSpec, onAutoSave]
  );

  const toggleExpandItem = (id: string) => {
    triggerHaptic("light");
    setExpandedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Мгновенное локальное обновление поля без блокировки UI и без скачков экрана
  const handleLocalFieldChange = (id: string, field: keyof LeadConstructionItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return { ...item, [field]: value };
      })
    );
  };

  // Обработчик завершения ввода (onBlur) — отправляет актуальное состояние в БД
  const handleFieldBlur = () => {
    persistChanges(itemsRef.current);
  };

  const handleAddItem = () => {
    triggerHaptic("medium");
    const newItemId = `item-${Date.now()}`;
    const newItem: LeadConstructionItem = {
      id: newItemId,
      signType: null,
      title: `Конструкция #${items.length + 1}`,
      lengthMm: null,
      heightMm: null,
      letterHeightMm: null,
      depthMm: null,
      faceMaterial: null,
      bodyMaterial: null,
      backMaterial: null,
      lightAndFrame: null,
      productionNotes: null,
      supplyNotes: null,
      sketchFileIds: [],
      mountingHeight: null,
      facadeType: null,
      powerSupply: null,
      approvalStatus: null,
      nightMountingOnly: false,
      comment: null,
    };
    const nextItems = [...items, newItem];
    setItems(nextItems);
    setExpandedItemIds((prev) => [...prev, newItemId]);
    persistChanges(nextItems);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("medium");
    const itemToDelete = items.find((i) => i.id === id);
    const itemTitle = itemToDelete?.title || "Конструкция";

    toast.confirm({
      title: `Удалить «${itemTitle}»?`,
      message: "Параметры и размеры этой конструкции будут удалены из тех-спецификации.",
      confirmText: "Да, удалить",
      cancelText: "Отмена",
      isDestructive: true,
      onConfirm: () => {
        if (items.length <= 1) {
          const resetItem: LeadConstructionItem = {
            id: "item-primary",
            signType: null,
            title: "Основная вывеска",
            lengthMm: null,
            heightMm: null,
            letterHeightMm: null,
          };
          const nextItems = [resetItem];
          setItems(nextItems);
          setExpandedItemIds([resetItem.id]);
          persistChanges(nextItems);
          return;
        }
        const nextItems = items.filter((i) => i.id !== id);
        setItems(nextItems);
        persistChanges(nextItems);
      },
    });
  };

  const handleSelectSignType = (itemId: string, typeId: string) => {
    triggerHaptic("light");
    const stObj = SIGN_TYPES.find((s) => s.id === typeId);
    const nextItems = items.map((i) => {
      if (i.id !== itemId) return i;
      const isDefaultTitle =
        !i.title ||
        i.title === "Основная вывеска" ||
        i.title.startsWith("Конструкция #") ||
        SIGN_TYPES.some((s) => s.label === i.title);
      return { 
        ...i, 
        signType: typeId,
        title: isDefaultTitle && stObj ? stObj.label : i.title 
      };
    });
    setItems(nextItems);
    setOpenDropdownItemId(null);
    persistChanges(nextItems);
  };

  const toggleSketchFile = (itemId: string, fileId: string) => {
    triggerHaptic("light");
    const nextItems = items.map((i) => {
      if (i.id !== itemId) return i;
      const current = Array.isArray(i.sketchFileIds) ? i.sketchFileIds : [];
      const exists = current.includes(fileId);
      const nextIds = exists ? current.filter((id) => id !== fileId) : [...current, fileId];
      return { ...i, sketchFileIds: nextIds };
    });
    setItems(nextItems);
    persistChanges(nextItems);
  };

  const setItemSubTab = (itemId: string, tab: ConstructionSubTab) => {
    triggerHaptic("light");
    setActiveSubTabs((prev) => ({ ...prev, [itemId]: tab }));
  };

  const handleDropdownChange = (itemId: string, field: keyof LeadConstructionItem, value: any) => {
    const nextItems = items.map((i) => {
      if (i.id !== itemId) return i;
      return { ...i, [field]: value };
    });
    setItems(nextItems);
    persistChanges(nextItems);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* ── БЛОК КОНСТРУКЦИЙ И ЗАДАЧ (СЖАТЫЙ РЕЖИМ + ИНДИВИДУАЛЬНЫЙ МОНТАЖ) ── */}
      <div className="bg-slate-50/80 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-orange-500" />
            Конструкции и задачи в заказе ({items.length})
          </span>

          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-2xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Добавить конструкцию</span>
          </button>
        </div>

        {/* Список конструкций с возможностью сворачивания */}
        <div className="space-y-2.5">
          {items.map((item, index) => {
            const isExpanded = expandedItemIds.includes(item.id);
            const activeSubTab: ConstructionSubTab = activeSubTabs[item.id] || "specs";
            const stObj = SIGN_TYPES.find((s) => s.id === item.signType);
            const hasDimensions = item.lengthMm || item.heightMm || item.letterHeightMm || item.depthMm;
            const mountingHeightObj = MOUNTING_HEIGHTS.find((h) => h.id === item.mountingHeight);
            const facadeTypeObj = FACADE_WALL_TYPES.find((w) => w.id === item.facadeType);
            const attachedIds = Array.isArray(item.sketchFileIds) ? item.sketchFileIds : [];
            const attachedCount = attachedIds.length;
            const hasMaterials = Boolean(item.faceMaterial || item.bodyMaterial || item.backMaterial || item.lightAndFrame);
            const hasWorkshopNotes = Boolean(item.productionNotes?.trim());
            const hasSupplyNotes = Boolean(item.supplyNotes?.trim());

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-all duration-200 shadow-2xs ${
                  isExpanded
                    ? "border-orange-300 ring-2 ring-orange-500/10 overflow-visible"
                    : "border-slate-200/80 hover:border-slate-300 overflow-hidden"
                }`}
              >
                {/* Заголовок конструкции (Сжатый режим / клик для раскрытия) */}
                <div
                  onClick={() => toggleExpandItem(item.id)}
                  className="p-3 sm:p-3.5 flex items-center justify-between gap-3 cursor-pointer select-none bg-slate-50/40 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-lg bg-orange-100 text-orange-800 text-xs font-black flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-black text-slate-900 text-xs truncate">
                          {item.title || stObj?.label || `Конструкция #${index + 1}`}
                        </span>

                        {stObj && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
                            {stObj.label}
                          </span>
                        )}

                        {hasMaterials && (
                          <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10px] font-bold shrink-0">
                            Материалы
                          </span>
                        )}
                        {hasWorkshopNotes && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-bold shrink-0">
                            Цех
                          </span>
                        )}
                        {hasSupplyNotes && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-bold shrink-0">
                            Закуп
                          </span>
                        )}
                        {attachedCount > 0 && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/70 text-[10px] font-bold shrink-0">
                            <Paperclip className="w-2.5 h-2.5" />
                            {attachedCount}
                          </span>
                        )}
                      </div>

                      {/* Краткая сводка габаритов и монтажа в сжатом виде */}
                      <p className="text-[11px] text-slate-500 font-bold mt-0.5 truncate">
                        {hasDimensions || mountingHeightObj || facadeTypeObj ? (
                          <span>
                            {item.lengthMm ? `${item.lengthMm} мм (Д)` : ""}
                            {item.heightMm ? ` × ${item.heightMm} мм (В)` : ""}
                            {item.depthMm ? ` × ${item.depthMm} мм (Г)` : ""}
                            {item.letterHeightMm ? ` • Буквы: ${item.letterHeightMm} мм` : ""}
                            {mountingHeightObj ? ` • ${mountingHeightObj.label}` : ""}
                            {facadeTypeObj ? ` • ${facadeTypeObj.label}` : ""}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">Параметры не заполнены</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(item.id, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Удалить конструкцию"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="p-1 rounded-lg text-slate-400">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-orange-600" : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Развернутый вид: форма редактирования конструкции с мини-табами */}
                {isExpanded && (
                  <div className="p-3.5 sm:p-4 border-t border-slate-100 space-y-3.5 bg-white animate-in fade-in duration-150">
                    {/* 1. Название и выбор типа конструкции */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-1">
                          Название конструкции (для цеха и AI)
                        </label>
                        <input
                          type="text"
                          value={item.title || ""}
                          onChange={(e) => handleLocalFieldChange(item.id, "title", e.target.value || null)}
                          onBlur={handleFieldBlur}
                          placeholder="например: HOTEL горизонтальная"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                        />
                      </div>

                      <div className="relative">
                        <label className="block text-[10px] text-slate-500 font-bold mb-1">
                          Тип рекламной конструкции
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic("light");
                            setOpenDropdownItemId((prev) => (prev === item.id ? null : item.id));
                          }}
                          className="w-full bg-slate-50 border border-slate-200 hover:border-orange-300 rounded-xl px-3 py-2 text-base sm:text-xs font-bold text-slate-900 flex items-center justify-between shadow-2xs transition cursor-pointer min-h-[40px]"
                        >
                          <span className="truncate">
                            {stObj ? stObj.label : "Выберите тип из каталога..."}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 ml-2 transition-transform duration-200 ${openDropdownItemId === item.id ? "rotate-180" : ""}`} />
                        </button>

                        {/* Выпадающий каталог с автозакрытием */}
                        {openDropdownItemId === item.id && (
                          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 max-h-60 overflow-y-auto space-y-1 animate-in fade-in zoom-in-95 duration-150">
                            <div className="px-2 py-1 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                              Каталог рекламных конструкций
                            </div>
                            {SIGN_TYPES.map((st) => {
                              const isCurrentSelected = item.signType === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => handleSelectSignType(item.id, st.id)}
                                  className={`w-full text-left px-3 py-2.5 rounded-xl text-base sm:text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                                    isCurrentSelected
                                      ? "bg-orange-50 text-orange-950 font-black border border-orange-200"
                                      : "hover:bg-slate-50 text-slate-700"
                                  }`}
                                >
                                  <span>{st.label}</span>
                                  {isCurrentSelected ? (
                                    <Check className="w-4 h-4 text-orange-600 stroke-[3]" />
                                  ) : (
                                    <span className="text-[10px] text-slate-400 font-normal">{st.category}</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Сегментированный переключатель 3 мини-табов */}
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setItemSubTab(item.id, "specs")}
                        className={cn(
                          "flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer",
                          activeSubTab === "specs"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-800"
                        )}
                      >
                        <Maximize className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span className="truncate">Размеры и Материалы</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setItemSubTab(item.id, "workshop")}
                        className={cn(
                          "flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer",
                          activeSubTab === "workshop"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-800"
                        )}
                      >
                        <Hammer className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Цех и Закуп</span>
                        {(hasWorkshopNotes || hasSupplyNotes) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setItemSubTab(item.id, "mounting")}
                        className={cn(
                          "flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer",
                          activeSubTab === "mounting"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-800"
                        )}
                      >
                        <Wrench className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">Монтаж и Эскизы</span>
                        {attachedCount > 0 && (
                          <span className="px-1 rounded bg-sky-100 text-sky-700 text-[9px] font-black shrink-0">
                            {attachedCount}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* ТАБ 1: РАЗМЕРЫ И МАТЕРИАЛЫ */}
                    {activeSubTab === "specs" && (
                      <div className="space-y-3 animate-in fade-in duration-150">
                        <div className="bg-slate-50/60 p-3 rounded-xl border border-slate-200/80 space-y-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Maximize className="w-3 h-3 text-orange-500" />
                            Размеры конструкции (в миллиметрах, мм)
                          </span>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Длина (мм)
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={item.lengthMm ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value === "" ? null : Number(e.target.value);
                                  handleLocalFieldChange(item.id, "lengthMm", val);
                                }}
                                onBlur={handleFieldBlur}
                                placeholder="3500"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-black focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition font-mono min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Высота (мм)
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={item.heightMm ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value === "" ? null : Number(e.target.value);
                                  handleLocalFieldChange(item.id, "heightMm", val);
                                }}
                                onBlur={handleFieldBlur}
                                placeholder="800"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-black focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition font-mono min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Высота букв (мм)
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={item.letterHeightMm ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value === "" ? null : Number(e.target.value);
                                  handleLocalFieldChange(item.id, "letterHeightMm", val);
                                }}
                                onBlur={handleFieldBlur}
                                placeholder="450"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-black focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition font-mono min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Глубина / борт (мм)
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={item.depthMm ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value === "" ? null : Number(e.target.value);
                                  handleLocalFieldChange(item.id, "depthMm", val);
                                }}
                                onBlur={handleFieldBlur}
                                placeholder="60"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-black focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition font-mono min-h-[40px]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50/60 p-3 rounded-xl border border-slate-200/80 space-y-2.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Layers className="w-3 h-3 text-indigo-500" />
                            Из чего делаем (материалы и цвет)
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Лицевая часть
                              </label>
                              <input
                                type="text"
                                value={item.faceMaterial || ""}
                                onChange={(e) => handleLocalFieldChange(item.id, "faceMaterial", e.target.value || null)}
                                onBlur={handleFieldBlur}
                                placeholder="например: Акрил 3 мм молочный + Oracal 8500"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Борт / корпус
                              </label>
                              <input
                                type="text"
                                value={item.bodyMaterial || ""}
                                onChange={(e) => handleLocalFieldChange(item.id, "bodyMaterial", e.target.value || null)}
                                onBlur={handleFieldBlur}
                                placeholder="например: ПВХ 3 мм 0.60, краска Arton белая мат"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Задняя стенка
                              </label>
                              <input
                                type="text"
                                value={item.backMaterial || ""}
                                onChange={(e) => handleLocalFieldChange(item.id, "backMaterial", e.target.value || null)}
                                onBlur={handleFieldBlur}
                                placeholder="например: ПВХ 8 мм или АКП 4 мм"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Подсветка и каркас
                              </label>
                              <input
                                type="text"
                                value={item.lightAndFrame || ""}
                                onChange={(e) => handleLocalFieldChange(item.id, "lightAndFrame", e.target.value || null)}
                                onBlur={handleFieldBlur}
                                placeholder="например: Диоды 6500K, алюм. профиль в цвет фасада"
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ТАБ 2: ЦЕХ И ЗАКУП */}
                    {activeSubTab === "workshop" && (
                      <div className="space-y-3 animate-in fade-in duration-150">
                        <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/70 space-y-1.5">
                          <label className="text-[10px] font-black text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                            <Hammer className="w-3.5 h-3.5 text-amber-600" />
                            Инструкция для производства (цех)
                          </label>
                          <textarea
                            rows={3}
                            value={item.productionNotes || ""}
                            onChange={(e) => handleLocalFieldChange(item.id, "productionNotes", e.target.value || null)}
                            onBlur={handleFieldBlur}
                            placeholder="Раскрой ЧПУ, фрезеровка бортов, покраска RAL, шаг диодов, вывод кабеля, сборка на раму..."
                            className="w-full bg-white border border-amber-200/80 rounded-xl px-3 py-2 text-slate-900 font-medium focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition resize-y"
                          />
                        </div>

                        <div className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-200/70 space-y-1.5">
                          <label className="text-[10px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                            <ShoppingCart className="w-3.5 h-3.5 text-emerald-600" />
                            Инструкция для закупщиков (снабжение)
                          </label>
                          <textarea
                            rows={3}
                            value={item.supplyNotes || ""}
                            onChange={(e) => handleLocalFieldChange(item.id, "supplyNotes", e.target.value || null)}
                            onBlur={handleFieldBlur}
                            placeholder="Что и сколько закупить: листы акрила/ПВХ, диоды, блоки питания (Вт/IP), профиль, краска, крепеж..."
                            className="w-full bg-white border border-emerald-200/80 rounded-xl px-3 py-2 text-slate-900 font-medium focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition resize-y"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">
                            Общее примечание по конструкции
                          </label>
                          <input
                            type="text"
                            value={item.comment || ""}
                            onChange={(e) => handleLocalFieldChange(item.id, "comment", e.target.value || null)}
                            onBlur={handleFieldBlur}
                            placeholder="Любые дополнительные нюансы или пожелания клиента..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:border-orange-500 outline-none text-base sm:text-xs shadow-2xs transition min-h-[40px]"
                          />
                        </div>
                      </div>
                    )}

                    {/* ТАБ 3: МОНТАЖ И ЭСКИЗЫ */}
                    {activeSubTab === "mounting" && (
                      <div className="space-y-3 animate-in fade-in duration-150">
                        <div className="bg-slate-50/60 p-3 rounded-xl border border-slate-200/80 space-y-2.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Wrench className="w-3 h-3 text-indigo-500" />
                            Монтажные условия для этой конструкции
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Высота монтажа от земли
                              </label>
                              <CustomDropdown
                                value={item.mountingHeight || ""}
                                onChange={(val) => handleDropdownChange(item.id, "mountingHeight", val || null)}
                                options={[
                                  { value: "", label: "Не указано" },
                                  ...MOUNTING_HEIGHTS.map((h) => ({ value: h.id, label: h.label })),
                                ]}
                                placeholder="Не указано"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1">
                                Материал фасада / стены
                              </label>
                              <CustomDropdown
                                value={item.facadeType || ""}
                                onChange={(val) => handleDropdownChange(item.id, "facadeType", val || null)}
                                options={[
                                  { value: "", label: "Не указано" },
                                  ...FACADE_WALL_TYPES.map((w) => ({ value: w.id, label: w.label })),
                                ]}
                                placeholder="Не указано"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1 flex items-center gap-1">
                                <Zap className="w-3 h-3 text-amber-500" />
                                Питание 220V (подключение)
                              </label>
                              <CustomDropdown
                                value={item.powerSupply || ""}
                                onChange={(val) => handleDropdownChange(item.id, "powerSupply", val || null)}
                                options={[
                                  { value: "", label: "Не указано" },
                                  ...POWER_SUPPLY_OPTIONS.map((p) => ({ value: p.id, label: p.label })),
                                ]}
                                placeholder="Не указано"
                                icon={Zap}
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-500 font-bold mb-1 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                                Согласование вывески
                              </label>
                              <CustomDropdown
                                value={item.approvalStatus || ""}
                                onChange={(val) => handleDropdownChange(item.id, "approvalStatus", val || null)}
                                options={[
                                  { value: "", label: "Не указано" },
                                  ...APPROVAL_STATUSES.map((a) => ({ value: a.id, label: a.label })),
                                ]}
                                placeholder="Не указано"
                                icon={ShieldCheck}
                              />
                            </div>
                          </div>

                          <div className="pt-1">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={Boolean(item.nightMountingOnly)}
                                onChange={(e) => handleDropdownChange(item.id, "nightMountingOnly", e.target.checked)}
                                className="w-4 h-4 rounded text-orange-600 border-slate-300 focus:ring-orange-500 cursor-pointer"
                              />
                              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                                <Moon className="w-3.5 h-3.5 text-indigo-600" />
                                Строго ночной монтаж
                              </span>
                            </label>
                          </div>
                        </div>

                        {/* Привязка эскизов заказа к конкретной конструкции */}
                        <div className="bg-sky-50/40 p-3 rounded-xl border border-sky-200/70 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                              Привязанные эскизы ({attachedCount})
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">
                              Нажмите на файл, чтобы привязать к этой конструкции
                            </span>
                          </div>

                          {files.length === 0 ? (
                            <p className="text-xs text-slate-500 py-2">
                              В заказе пока нет загруженных файлов. Загрузите макеты во вкладке «Файлы».
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {files.map((file) => {
                                const isAttached = attachedIds.includes(file.id);
                                const isImage =
                                  file.mimeType?.startsWith("image/") ||
                                  /\.(png|jpe?g|webp|gif)$/i.test(file.name || file.url);

                                return (
                                  <div
                                    key={file.id}
                                    onClick={() => toggleSketchFile(item.id, file.id)}
                                    className={cn(
                                      "group relative rounded-xl border overflow-hidden cursor-pointer transition select-none bg-white",
                                      isAttached
                                        ? "border-sky-500 ring-2 ring-sky-500/20 shadow-xs"
                                        : "border-slate-200 hover:border-slate-300 opacity-80 hover:opacity-100"
                                    )}
                                  >
                                    <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden relative">
                                      {isImage ? (
                                        <img
                                          src={file.url}
                                          alt={file.name}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <Paperclip className="w-5 h-5 text-slate-400" />
                                      )}

                                      <div
                                        className={cn(
                                          "absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black transition",
                                          isAttached
                                            ? "bg-sky-600 text-white shadow-sm"
                                            : "bg-white/85 text-slate-400 border border-slate-200"
                                        )}
                                      >
                                        {isAttached ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                                      </div>

                                      {onOpenFile && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            triggerHaptic("light");
                                            onOpenFile(file);
                                          }}
                                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-slate-900/65 text-white opacity-0 group-hover:opacity-100 transition hover:bg-slate-900 cursor-pointer"
                                          title="Открыть просмотр"
                                        >
                                          <Eye className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>

                                    <div className="px-2 py-1.5">
                                      <p className="text-[10px] font-bold text-slate-700 truncate">
                                        {file.name}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
