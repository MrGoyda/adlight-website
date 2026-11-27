"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ExternalLink,
  Instagram,
  Star,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Video,
  Sparkles,
  Image as ImageIcon,
} from "lucide-react";
import { PortfolioStatus } from "@prisma/client";
import { CATEGORIES } from "@/lib/projectsData";
import { getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import { triggerHaptic } from "@/lib/haptics";
import {
  togglePortfolioStatus,
  togglePortfolioFeatured,
  deletePortfolioItem,
} from "../actions";
import PortfolioEditorModal, { AdminPortfolioItem } from "./PortfolioEditorModal";

export default function PortfolioAdminClient({
  initialItems,
}: {
  initialItems: AdminPortfolioItem[];
}) {
  const [items, setItems] = useState<AdminPortfolioItem[]>(initialItems);
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT" | "INSTAGRAM">("ALL");
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<AdminPortfolioItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const stats = useMemo(() => {
    const published = items.filter((i) => i.status === PortfolioStatus.PUBLISHED).length;
    const featured = items.filter((i) => i.isFeatured && i.status === PortfolioStatus.PUBLISHED).length;
    const withInstagram = items.filter((i) => Boolean(i.instagramUrl)).length;
    return { total: items.length, published, featured, withInstagram };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === "PUBLISHED" && item.status !== PortfolioStatus.PUBLISHED) return false;
      if (filter === "DRAFT" && item.status !== PortfolioStatus.DRAFT) return false;
      if (filter === "INSTAGRAM" && !item.instagramUrl) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q) ||
          (item.location || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filter, search]);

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
      setItems((prev) => prev.map((i) => (i.id === item.id ? res.data : i)));
    }
  };

  const handleToggleFeatured = async (item: AdminPortfolioItem) => {
    triggerHaptic("light");
    const res = await togglePortfolioFeatured(item.id, !item.isFeatured);
    if (res.success && res.data) {
      triggerHaptic("success");
      setItems((prev) => prev.map((i) => (i.id === item.id ? res.data : i)));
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
            Публикуйте кейсы с фото, видео, ценами и перелинковкой на Instagram Reels.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/portfolio"
            target="_blank"
            className="px-4 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Открыть на сайте
          </Link>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer"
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
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</div>
            <div className={`text-2xl font-black mt-1 ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "Все" },
            { id: "PUBLISHED", label: "Опубликованные" },
            { id: "DRAFT", label: "Черновики" },
            { id: "INSTAGRAM", label: "С Instagram" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setFilter(tab.id as typeof filter);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-orange-50 text-orange-600 border border-orange-200"
                  : "bg-slate-50 text-slate-600 border border-slate-200/60 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, адресу..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600">Кейсы не найдены</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isPub = item.status === PortfolioStatus.PUBLISHED;
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  <img
                    src={item.coverImage}
                    alt={item.seoAlt || item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                        isPub
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-800/80 text-white"
                      }`}
                    >
                      {isPub ? "Опубликован" : "Черновик"}
                    </span>
                    {item.videoUrl && (
                      <span className="px-2 py-1 rounded-lg bg-slate-900/80 text-white text-[10px] font-bold flex items-center gap-1">
                        <Video className="w-3 h-3" /> Видео
                      </span>
                    )}
                    {item.instagramUrl && (
                      <span className="px-2 py-1 rounded-lg bg-pink-600 text-white text-[10px] font-bold flex items-center gap-1">
                        <Instagram className="w-3 h-3" /> Reels
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(item)}
                    title={item.isFeatured ? "Убрать с главной" : "Закрепить на главной"}
                    className={`absolute top-3 right-3 w-8 h-8 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                      item.isFeatured
                        ? "bg-orange-500 border-orange-500 text-white"
                        : "bg-white/90 border-slate-200 text-slate-400 hover:text-orange-500"
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {item.categories.slice(0, 3).map((catId) => {
                        const label = getPortfolioCategoryLabel(catId, catId);
                        return (
                          <span
                            key={catId}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold"
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                    <h3 className="text-base font-black text-slate-900 line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                    {item.showPrice && item.priceLabel && (
                      <div className="mt-2 inline-block px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 text-xs font-black">
                        {item.priceLabel}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Изменить
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        title={isPub ? "Скрыть в черновики" : "Опубликовать"}
                        className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
                      >
                        {isPub ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/portfolio/${item.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600"
                        title="Открыть на сайте"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/70 text-red-600 cursor-pointer"
                        title="Удалить"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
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
