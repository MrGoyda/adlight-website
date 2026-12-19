"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Instagram,
  MapPin,
  Star,
  Trash2,
  Video,
} from "lucide-react";
import { PortfolioStatus } from "@prisma/client";
import { getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import { cn } from "@/lib/utils";
import type { AdminPortfolioItem } from "./PortfolioEditorModal";

interface PortfolioAdminCardProps {
  item: AdminPortfolioItem;
  viewMode: "grid" | "list";
  onEdit: (item: AdminPortfolioItem) => void;
  onToggleStatus: (item: AdminPortfolioItem) => void;
  onToggleFeatured: (item: AdminPortfolioItem) => void;
  onDelete: (item: AdminPortfolioItem) => void;
}

function formatShortDate(rawDate: string): string {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function PortfolioAdminCard({
  item,
  viewMode,
  onEdit,
  onToggleStatus,
  onToggleFeatured,
  onDelete,
}: PortfolioAdminCardProps) {
  const [imgError, setImgError] = useState(false);
  const isPub = item.status === PortfolioStatus.PUBLISHED;
  const formattedDate = formatShortDate(item.date);
  const photosCount = item.gallery?.length || (item.coverImage ? 1 : 0);

  if (viewMode === "list") {
    return (
      <div className="group bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="relative w-24 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/60">
            {!imgError && item.coverImage ? (
              <img
                src={item.coverImage}
                alt={item.seoAlt || item.title}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover block"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <ImageIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span
                className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-black uppercase",
                  isPub
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                )}
              >
                {isPub ? "Опубликован" : "Черновик"}
              </span>
              {item.categories.slice(0, 2).map((catId) => (
                <span
                  key={catId}
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold truncate max-w-[130px]"
                >
                  {getPortfolioCategoryLabel(catId, catId)}
                </span>
              ))}
              {formattedDate && (
                <span className="text-[11px] font-medium text-slate-400">
                  {formattedDate}
                </span>
              )}
            </div>

            <h3 className="text-sm font-black text-slate-900 truncate">
              {item.title}
            </h3>

            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
              {item.showPrice && item.priceLabel && (
                <span className="font-extrabold text-orange-600 truncate max-w-[180px]">
                  {item.priceLabel}
                </span>
              )}
              {item.location && (
                <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                  <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                  {item.location}
                </span>
              )}
              <span className="text-slate-400 font-medium">
                {photosCount} фото
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFeatured(item)}
            title={item.isFeatured ? "Убрать с главной" : "Закрепить на главной"}
            className={cn(
              "p-2 rounded-xl border transition-colors cursor-pointer",
              item.isFeatured
                ? "bg-orange-50 border-orange-200 text-orange-500"
                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-orange-500"
            )}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 text-xs font-bold text-slate-700 hover:text-orange-600 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" /> Изменить
          </button>
          <button
            type="button"
            onClick={() => onToggleStatus(item)}
            title={isPub ? "Скрыть в черновики" : "Опубликовать"}
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
          >
            {isPub ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <Link
            href={`/portfolio/${item.slug}`}
            target="_blank"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600"
            title="Открыть на сайте"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/70 text-red-600 cursor-pointer"
            title="Удалить"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg hover:shadow-slate-900/[0.04] hover:border-slate-300/80 transition-all duration-200 flex flex-col min-w-0">
      {/* Фиксированный контейнер обложки (никогда не растягивается и не сжимается) */}
      <div className="relative w-full aspect-[16/10] shrink-0 overflow-hidden bg-slate-100">
        {!imgError && item.coverImage ? (
          <img
            src={item.coverImage}
            alt={item.seoAlt || item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-300">
            <ImageIcon className="w-8 h-8" />
            <span className="text-[11px] font-bold text-slate-400">Нет обложки</span>
          </div>
        )}

        {/* Мягкие градиенты для читаемости бейджей */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/30 pointer-events-none"
        />

        {/* Верхние бейджи статуса и медиа */}
        <div className="absolute top-3 left-3 right-12 flex flex-wrap gap-1.5">
          <span
            className={cn(
              "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide shadow-xs",
              isPub ? "bg-emerald-500 text-white" : "bg-slate-800/90 text-white"
            )}
          >
            {isPub ? "Опубликован" : "Черновик"}
          </span>
          {item.videoUrl && (
            <span className="px-2 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-bold flex items-center gap-1">
              <Video className="w-3 h-3" /> Видео
            </span>
          )}
          {item.instagramUrl && (
            <span className="px-2 py-1 rounded-lg bg-pink-600 text-white text-[10px] font-bold flex items-center gap-1">
              <Instagram className="w-3 h-3" /> Reels
            </span>
          )}
        </div>

        {/* Кнопка «На главной» */}
        <button
          type="button"
          onClick={() => onToggleFeatured(item)}
          title={item.isFeatured ? "Убрать с главной" : "Закрепить на главной"}
          className={cn(
            "absolute top-3 right-3 w-8 h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer shadow-xs",
            item.isFeatured
              ? "bg-orange-500 border-orange-500 text-white"
              : "bg-white/90 border-white/60 text-slate-500 hover:text-orange-500 hover:bg-white"
          )}
        >
          <Star className="w-4 h-4 fill-current" />
        </button>

        {/* Нижняя панель на фото: количество фото и дата */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-bold text-white/95">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/55 backdrop-blur-xs">
            <ImageIcon className="w-3 h-3" /> {photosCount}
          </span>
          {formattedDate && (
            <span className="px-2 py-0.5 rounded-md bg-slate-950/55 backdrop-blur-xs">
              {formattedDate}
            </span>
          )}
        </div>
      </div>

      {/* Тело карточки с выровненной высотой блоков */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4 min-w-0">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5 mb-2 min-h-[1.375rem]">
            {item.categories.slice(0, 3).map((catId) => (
              <span
                key={catId}
                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold truncate max-w-[140px]"
              >
                {getPortfolioCategoryLabel(catId, catId)}
              </span>
            ))}
          </div>

          <h3
            title={item.title}
            className="text-[15px] font-black text-slate-900 leading-snug line-clamp-2 min-h-[2.625rem]"
          >
            {item.title}
          </h3>

          <p className="text-xs font-medium text-slate-500 leading-relaxed line-clamp-2 min-h-[2.25rem] mt-1.5">
            {item.description}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2 min-h-[1.75rem]">
            {item.showPrice && item.priceLabel ? (
              <span className="inline-block px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200/60 text-orange-700 text-xs font-black truncate max-w-[65%]">
                {item.priceLabel}
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-slate-400">
                Цена не показана
              </span>
            )}

            {item.location && (
              <span
                title={item.location}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 truncate max-w-[35%]"
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{item.location}</span>
              </span>
            )}
          </div>
        </div>

        {/* Панель действий */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 text-xs font-bold text-slate-700 hover:text-orange-600 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> Изменить
            </button>
            <button
              type="button"
              onClick={() => onToggleStatus(item)}
              title={isPub ? "Скрыть в черновики" : "Опубликовать"}
              className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
            >
              {isPub ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/portfolio/${item.slug}`}
              target="_blank"
              className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors"
              title="Открыть на сайте"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => onDelete(item)}
              className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/70 text-red-600 transition-colors cursor-pointer"
              title="Удалить"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
