"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { PortfolioStatus } from "@prisma/client";
import { CATEGORIES } from "@/lib/projectsData";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import {
  deletePortfolioItem,
  togglePortfolioFeatured,
  togglePortfolioStatus,
} from "../actions";
import PortfolioAdminCard from "./PortfolioAdminCard";
import PortfolioEditorModal, { AdminPortfolioItem } from "./PortfolioEditorModal";

type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT" | "FEATURED" | "INSTAGRAM";

export default function PortfolioAdminClient({
  initialItems,
}: {
  initialItems: AdminPortfolioItem[];
}) {
  const [items, setItems] = useState<AdminPortfolioItem[]>(initialItems);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<AdminPortfolioItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const stats = useMemo(() => {
    const published = items.filter((i) => i.status === PortfolioStatus.PUBLISHED).length;
    const drafts = items.filter((i) => i.status === PortfolioStatus.DRAFT).length;
    const featured = items.filter(
      (i) => i.isFeatured && i.status === PortfolioStatus.PUBLISHED
    ).length;
    const withInstagram = items.filter((i) => Boolean(i.instagramUrl)).length;
    return { total: items.length, published, drafts, featured, withInstagram };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === "PUBLISHED" && item.status !== PortfolioStatus.PUBLISHED) return false;
      if (filter === "DRAFT" && item.status !== PortfolioStatus.DRAFT) return false;
      if (
        filter === "FEATURED" &&
        !(item.isFeatured && item.status === PortfolioStatus.PUBLISHED)
      ) {
        return false;
      }
      if (filter === "INSTAGRAM" && !item.instagramUrl) return false;

      if (categoryFilter !== "ALL" && !item.categories.includes(categoryFilter)) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q) ||
          (item.location || "").toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filter, categoryFilter, search]);

  const handleOpenCreate = () => {
    triggerHaptic("light");
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AdminPortfolioItem) => {
    triggerHaptic("light");
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaved = (saved: AdminPortfolioItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
    setIsModalOpen(false);
  };

  const handleToggleStatus = async (item: AdminPortfolioItem) => {
    triggerHaptic("light");
    const nextStatus =
      item.status === PortfolioStatus.PUBLISHED
        ? PortfolioStatus.DRAFT
        : PortfolioStatus.PUBLISHED;
    const res = await togglePortfolioStatus(item.id, nextStatus);
    if (res.success && res.data) {
      triggerHaptic("success");
      const updated = res.data as unknown as AdminPortfolioItem;
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    }
  };

  const handleToggleFeatured = async (item: AdminPortfolioItem) => {
    triggerHaptic("light");
    const res = await togglePortfolioFeatured(item.id, !item.isFeatured);
    if (res.success && res.data) {
      triggerHaptic("success");
      const updated = res.data as unknown as AdminPortfolioItem;
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    }
  };

  const handleDelete = async (item: AdminPortfolioItem) => {
    if (!confirm(`Удалить кейс «${item.title}» из портфолио?`)) return;
    triggerHaptic("medium");
    const res = await deletePortfolioItem(item.id);
    if (res.success) {
      triggerHaptic("success");
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    }
  };

  const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Все", count: stats.total },
    { id: "PUBLISHED", label: "Опубликованные", count: stats.published },
    { id: "DRAFT", label: "Черновики", count: stats.drafts },
    { id: "FEATURED", label: "На главной", count: stats.featured },
    { id: "INSTAGRAM", label: "С Instagram", count: stats.withInstagram },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_10px_30px_rgba(0,0,0,0.015)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Контент сайта и Instagram
          </div>
          <h1 className="text-2xl font-black text-slate-900">Портфолио работ</h1>
          <p className="text-sm text-slate-500 font-medium">
            Управляйте кейсами, фотографиями, ценами и перелинковкой на услуги сайта.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/portfolio"
            target="_blank"
            className="px-4 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2 transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> Открыть на сайте
          </Link>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-orange-500/20 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Добавить кейс
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Всего кейсов", value: stats.total, color: "text-slate-900" },
          { label: "Опубликовано", value: stats.published, color: "text-emerald-600" },
          { label: "На главной (Bento)", value: stats.featured, color: "text-orange-600" },
          { label: "Связано с Instagram", value: stats.withInstagram, color: "text-pink-600" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs"
          >
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {kpi.label}
            </div>
            <div className={cn("text-2xl font-black mt-1", kpi.color)}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Filters, Category, Search & View Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setFilter(tab.id);
                  }}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 border",
                    active
                      ? "bg-orange-50 text-orange-600 border-orange-200"
                      : "bg-slate-50 text-slate-600 border-slate-200/60 hover:bg-slate-100"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md text-[10px] font-black",
                      active ? "bg-orange-100 text-orange-700" : "bg-white text-slate-500"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <select
              aria-label="Фильтр по категории"
              value={categoryFilter}
              onChange={(e) => {
                triggerHaptic("light");
                setCategoryFilter(e.target.value);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="ALL">Все категории</option>
              {CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию, адресу..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setViewMode("grid");
                }}
                title="Сетка"
                className={cn(
                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-white text-orange-600 shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                )}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setViewMode("list");
                }}
                title="Компактный список"
                className={cn(
                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-white text-orange-600 shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid / List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600">Кейсы не найдены</p>
        </div>
      ) : viewMode === "list" ? (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <PortfolioAdminCard
              key={item.id}
              item={item}
              viewMode="list"
              onEdit={handleOpenEdit}
              onToggleStatus={handleToggleStatus}
              onToggleFeatured={handleToggleFeatured}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 items-stretch">
          {filteredItems.map((item) => (
            <PortfolioAdminCard
              key={item.id}
              item={item}
              viewMode="grid"
              onEdit={handleOpenEdit}
              onToggleStatus={handleToggleStatus}
              onToggleFeatured={handleToggleFeatured}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <PortfolioEditorModal
        isOpen={isModalOpen}
        item={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
