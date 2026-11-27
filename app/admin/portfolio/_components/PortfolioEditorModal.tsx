"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Upload,
  Image as ImageIcon,
  Video,
  Instagram,
  Copy,
  Check,
  Sparkles,
  Trash2,
  Star,
  Globe,
  Loader2,
  DollarSign,
} from "lucide-react";
import { PortfolioStatus } from "@prisma/client";
import { CATEGORIES, PORTFOLIO_TAGS } from "@/lib/projectsData";
import { triggerHaptic } from "@/lib/haptics";
import { savePortfolioItem, PortfolioTechSpecsInput } from "../actions";

export interface AdminPortfolioItem {
  id: string;
  title: string;
  slug: string;
  status: PortfolioStatus;
  isFeatured: boolean;
  sortOrder: number;
  date: string;
  categories: string[];
  description: string;
  location: string | null;
  completionTime: string | null;
  challenge: string | null;
  process: string | null;
  solution: string | null;
  techSpecs: PortfolioTechSpecsInput | null;
  priceFrom: number | null;
  priceExact: number | null;
  priceLabel: string | null;
  showPrice: boolean;
  coverImage: string;
  seoAlt: string | null;
  gallery: string[];
  videoUrl: string | null;
  instagramUrl: string | null;
  instagramCtaText: string | null;
  relatedServiceSlug: string | null;
  leadId: string | null;
}

interface PortfolioEditorModalProps {
  isOpen: boolean;
  item: AdminPortfolioItem | null;
  onClose: () => void;
  onSaved: (saved: AdminPortfolioItem) => void;
}

const SERVICE_OPTIONS = [
  { value: "", label: "Общий калькулятор (/calculator)" },
  { value: "volume-letters", label: "Объемные буквы (/services/volume-letters)" },
  { value: "lightboxes", label: "Лайтбоксы (/services/lightboxes)" },
  { value: "neon", label: "Неоновые вывески (/services/neon)" },
  { value: "panel-brackets", label: "Панель-кронштейны (/services/panel-brackets)" },
  { value: "roof-installations", label: "Крышные установки (/services/roof-installations)" },
  { value: "entrance-groups", label: "Входные группы (/services/entrance-groups)" },
  { value: "interior", label: "Интерьерная реклама (/services/interior)" },
];

export default function PortfolioEditorModal({
  isOpen,
  item,
  onClose,
  onSaved,
}: PortfolioEditorModalProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"media" | "seo" | "promo">("media");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<"utm" | "caption" | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<PortfolioStatus>(PortfolioStatus.DRAFT);
  const [isFeatured, setIsFeatured] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [categories, setCategories] = useState<string[]>(["letters"]);
  const [location, setLocation] = useState("г. Астана");
  const [completionTime, setCompletionTime] = useState("7 дней");
  const [description, setDescription] = useState("");
  const [challenge, setChallenge] = useState("");
  const [process, setProcess] = useState("");
  const [solution, setSolution] = useState("");

  const [face, setFace] = useState("Акрил светорассеивающий 3 мм");
  const [body, setBody] = useState("ПВХ / Алюмокомпозит");
  const [light, setLight] = useState("Светодиодные модули IP67");
  const [mount, setMount] = useState("Скрытый металлокаркас");
  const [warranty, setWarranty] = useState("24 месяца");

  const [showPrice, setShowPrice] = useState(false);
  const [priceFrom, setPriceFrom] = useState<string>("");
  const [priceExact, setPriceExact] = useState<string>("");
  const [priceLabel, setPriceLabel] = useState("");

  const [coverImage, setCoverImage] = useState("");
  const [seoAlt, setSeoAlt] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");

  const [instagramUrl, setInstagramUrl] = useState("");
  const [instagramCtaText, setInstagramCtaText] = useState("Смотреть видео монтажа в Reels");
  const [relatedServiceSlug, setRelatedServiceSlug] = useState("volume-letters");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setActiveTab("media");

    if (item) {
      setTitle(item.title);
      setSlug(item.slug);
      setStatus(item.status);
      setIsFeatured(item.isFeatured);
      setDate(item.date ? new Date(item.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));
      setCategories(item.categories?.length ? item.categories : ["letters"]);
      setLocation(item.location || "г. Астана");
      setCompletionTime(item.completionTime || "7 дней");
      setDescription(item.description || "");
      setChallenge(item.challenge || "");
      setProcess(item.process || "");
      setSolution(item.solution || "");

      setFace(item.techSpecs?.face || "Акрил светорассеивающий 3 мм");
      setBody(item.techSpecs?.body || "ПВХ / Алюмокомпозит");
      setLight(item.techSpecs?.light || "Светодиодные модули IP67");
      setMount(item.techSpecs?.mount || "Скрытый металлокаркас");
      setWarranty(item.techSpecs?.warranty || "24 месяца");

      setShowPrice(Boolean(item.showPrice));
      setPriceFrom(item.priceFrom ? String(item.priceFrom) : "");
      setPriceExact(item.priceExact ? String(item.priceExact) : "");
      setPriceLabel(item.priceLabel || "");

      setCoverImage(item.coverImage || "");
      setSeoAlt(item.seoAlt || "");
      setGallery(item.gallery || []);
      setVideoUrl(item.videoUrl || "");
      setInstagramUrl(item.instagramUrl || "");
      setInstagramCtaText(item.instagramCtaText || "Смотреть видео монтажа в Reels");
      setRelatedServiceSlug(item.relatedServiceSlug || "");
    } else {
      setTitle("");
      setSlug("");
      setStatus(PortfolioStatus.PUBLISHED);
      setIsFeatured(true);
      setDate(new Date().toISOString().slice(0, 10));
      setCategories(["letters"]);
      setLocation("г. Астана");
      setCompletionTime("7 дней");
      setDescription("");
      setChallenge("");
      setProcess("");
      setSolution("");
      setFace("Акрил светорассеивающий 3 мм");
      setBody("ПВХ / Алюмокомпозит");
      setLight("Светодиодные модули IP67");
      setMount("Скрытый металлокаркас");
      setWarranty("24 месяца");
      setShowPrice(false);
      setPriceFrom("");
      setPriceExact("");
      setPriceLabel("");
      setCoverImage("");
      setSeoAlt("");
      setGallery([]);
      setVideoUrl("");
      setInstagramUrl("");
      setInstagramCtaText("Смотреть видео монтажа в Reels");
      setRelatedServiceSlug("volume-letters");
    }
  }, [isOpen, item]);

  if (!isOpen || !mounted) return null;

  const uploadFileToR2 = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "portfolio");

    const res = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Ошибка загрузки файла");
    }
    return data.url as string;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError(null);
    try {
      const url = await uploadFileToR2(file);
      if (url) {
        setCoverImage(url);
        if (!gallery.includes(url)) {
          setGallery((prev) => [url, ...prev]);
        }
        triggerHaptic("success");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки обложки");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingGallery(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const f of files) {
        const url = await uploadFileToR2(f);
        if (url) uploaded.push(url);
      }
      setGallery((prev) => [...prev, ...uploaded]);
      if (!coverImage && uploaded[0]) {
        setCoverImage(uploaded[0]);
      }
      triggerHaptic("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки галереи");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    setError(null);
    try {
      const url = await uploadFileToR2(file);
      if (url) {
        setVideoUrl(url);
        triggerHaptic("success");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки видео");
    } finally {
      setUploadingVideo(false);
    }
  };

  const toggleCategory = (catId: string) => {
    triggerHaptic("light");
    setCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const effectiveSlug = slug.trim() || title.trim().toLowerCase().replace(/\s+/g, "-") || "new-project";
  const instagramUtmUrl = `https://adlight.kz/portfolio/${effectiveSlug}?utm_source=instagram&utm_medium=reels&utm_campaign=${effectiveSlug}`;

  const computedPriceText =
    priceLabel.trim() ||
    (priceExact ? `${Number(priceExact).toLocaleString("ru-RU")} ₸` : "") ||
    (priceFrom ? `от ${Number(priceFrom).toLocaleString("ru-RU")} ₸` : "");

  const instagramCaptionTemplate = [
    `✨ Новый реализованный проект: ${title || "Вывеска для бизнеса"}`,
    location ? `📍 Локация: ${location}` : null,
    completionTime ? `⏱ Срок изготовления: ${completionTime}` : null,
    showPrice && computedPriceText ? `💰 Бюджет проекта: ${computedPriceText}` : null,
    "",
    description || "Изготовили и смонтировали световую конструкцию под ключ с гарантией до 24 месяцев и соблюдением дизайн-кода Астаны.",
    "",
    `🔧 Материалы: ${face} / ${body}`,
    `💡 Подсветка: ${light}`,
    "",
    `👉 Полная смета, фото «до/после» и расчёт похожего проекта — на сайте:`,
    instagramUtmUrl,
    "",
    "#наружнаярекламаастана #вывескаастана #объемныебуквыастана #лайтбоксастана #adlightkz",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const copyText = async (text: string, key: "utm" | "caption") => {
    triggerHaptic("light");
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    triggerHaptic("light");

    const res = await savePortfolioItem({
      id: item?.id,
      title,
      slug: slug || undefined,
      status,
      isFeatured,
      date,
      categories,
      description,
      location,
      completionTime,
      challenge,
      process,
      solution,
      techSpecs: { face, body, light, mount, warranty },
      priceFrom: priceFrom ? Number(priceFrom) : null,
      priceExact: priceExact ? Number(priceExact) : null,
      priceLabel: priceLabel || (computedPriceText || null),
      showPrice,
      coverImage,
      seoAlt,
      gallery,
      videoUrl,
      instagramUrl,
      instagramCtaText,
      relatedServiceSlug,
      leadId: item?.leadId || null,
    });

    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.data) {
      triggerHaptic("success");
      onSaved(res.data);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {item ? `Редактировать кейс: ${item.title}` : "Новый кейс в портфолио"}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Публикация напрямую на сайт adlight.kz с SEO, видео и связкой Instagram
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 pb-0 border-b border-slate-100 flex gap-2 bg-white">
          {[
            { id: "media", label: "1. Основное и Медиа" },
            { id: "seo", label: "2. Кейс, Смета и SEO" },
            { id: "promo", label: "3. Цена и Instagram-связка" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setActiveTab(tab.id as typeof activeTab);
              }}
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "border-orange-500 text-orange-600 bg-orange-50/40"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {error}
            </div>
          )}

          {activeTab === "media" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Название проекта *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Например: Кофейня Aroma — вывеска"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    URL Slug (оставьте пустым для автогенерации)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="aroma-coffee-sign"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Статус</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PortfolioStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value={PortfolioStatus.PUBLISHED}>Опубликован на сайте</option>
                    <option value={PortfolioStatus.DRAFT}>Черновик (скрыт)</option>
                    <option value={PortfolioStatus.ARCHIVED}>В архиве</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Дата сдачи</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Срок выполнения</label>
                  <input
                    type="text"
                    value={completionTime}
                    onChange={(e) => setCompletionTime(e.target.value)}
                    placeholder="7 дней"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Адрес / Локация</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="г. Астана, пр. Мангилик Ел, 55"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer mt-5">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => {
                      triggerHaptic("light");
                      setIsFeatured(e.target.checked);
                    }}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-orange-500" /> Показывать на Главной странице
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">Категории</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.filter((c) => c.id !== "all").map((cat) => {
                    const active = categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-orange-500 text-white border-orange-500"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-orange-300"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  Теги технологий и услуг (2–4 точных тега для SEO и перелинковки)
                </label>
                <div className="flex flex-wrap gap-2">
                  {PORTFOLIO_TAGS.map((tag) => {
                    const active = categories.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleCategory(tag.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Краткое описание (для карточки и SEO) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Изготовление световых объемных букв из жидкого акрила с контражурной подсветкой..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Cover + Gallery */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-orange-500" /> Фотографии проекта (Cloudflare R2)
                    </h4>
                    <p className="text-xs text-slate-500">Обложка обязательна. Галерея поддерживает массовую загрузку.</p>
                  </div>
                  <div className="flex gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5">
                      {uploadingCover ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      Обложка
                      <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                    </label>
                    <label className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white cursor-pointer flex items-center gap-1.5">
                      {uploadingGallery ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      + Фото в галерею
                      <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} />
                    </label>
                  </div>
                </div>

                {coverImage && (
                  <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-slate-200">
                    <img src={coverImage} alt="Обложка" className="w-20 h-16 object-cover rounded-lg border border-slate-100" />
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold uppercase text-orange-600">Главное фото (Обложка)</span>
                      <input
                        type="text"
                        value={seoAlt}
                        onChange={(e) => setSeoAlt(e.target.value)}
                        placeholder="SEO Alt: Световая вывеска ... в Астане"
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                )}

                {gallery.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {gallery.map((url, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 bg-white">
                        <img src={url} alt={`Фото ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => setCoverImage(url)}
                            title="Сделать обложкой"
                            className="p-1.5 rounded-lg bg-white text-orange-600 cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                            title="Удалить"
                            className="p-1.5 rounded-lg bg-white text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Video */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <Video className="w-4 h-4 text-orange-500" /> Видео проекта (MP4/MOV в R2 или ссылка YouTube)
                  </h4>
                  <label className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5">
                    {uploadingVideo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    Загрузить видео (до 50 МБ)
                    <input type="file" accept="video/mp4,video/quicktime" className="hidden" onChange={handleVideoUpload} />
                  </label>
                </div>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://media.adlight.kz/portfolio/...mp4 или https://youtube.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">01. Задача клиента</label>
                <textarea
                  rows={3}
                  value={challenge}
                  onChange={(e) => setChallenge(e.target.value)}
                  placeholder="Какую проблему нужно было решить заказчику..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">02. Процесс и нюансы производства</label>
                <textarea
                  rows={3}
                  value={process}
                  onChange={(e) => setProcess(e.target.value)}
                  placeholder="Сложности монтажа, согласование дизайн-кода, выбор материалов..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">03. Итоговое решение</label>
                <textarea
                  rows={3}
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  placeholder="Что получили в итоге..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Технические характеристики (для сайдбара и AI-поисковиков)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" value={face} onChange={(e) => setFace(e.target.value)} placeholder="Лицевая часть" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
                  <input type="text" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Борт / Корпус" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
                  <input type="text" value={light} onChange={(e) => setLight(e.target.value)} placeholder="Светотехника" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
                  <input type="text" value={mount} onChange={(e) => setMount(e.target.value)} placeholder="Монтаж" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
                  <input type="text" value={warranty} onChange={(e) => setWarranty(e.target.value)} placeholder="Гарантия" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
                  <select
                    value={relatedServiceSlug}
                    onChange={(e) => setRelatedServiceSlug(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === "promo" && (
            <div className="space-y-5">
              {/* Price block */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-orange-500" /> Стоимость проекта (SEO Offer + доверие)
                  </h4>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPrice}
                      onChange={(e) => {
                        triggerHaptic("light");
                        setShowPrice(e.target.checked);
                      }}
                      className="w-4 h-4 accent-orange-500"
                    />
                    Показывать цену на сайте
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Цена ОТ (₸)</label>
                    <input
                      type="number"
                      value={priceFrom}
                      onChange={(e) => setPriceFrom(e.target.value)}
                      placeholder="180000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Точная цена (₸)</label>
                    <input
                      type="number"
                      value={priceExact}
                      onChange={(e) => setPriceExact(e.target.value)}
                      placeholder="320000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Текст цены (подпись)</label>
                    <input
                      type="text"
                      value={priceLabel}
                      onChange={(e) => setPriceLabel(e.target.value)}
                      placeholder="под ключ 320 000 ₸"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Instagram cross-linking */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-pink-50/70 via-white to-orange-50/60 border border-pink-200/70 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-600 to-orange-500 text-white flex items-center justify-center">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900">Перелинковка «Сайт ↔ Instagram»</h4>
                    <p className="text-xs text-slate-500">
                      Привяжите ссылку на Reels/пост, а готовый текст и UTM-ссылку скопируйте обратно в Instagram.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Ссылка на пост / Reels в Instagram</label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://www.instagram.com/reel/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Призыв на кнопке на сайте</label>
                    <input
                      type="text"
                      value={instagramCtaText}
                      onChange={(e) => setInstagramCtaText(e.target.value)}
                      placeholder="Смотреть видео монтажа в Reels"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-orange-500" /> Ссылка для Instagram Stories / Bio (с UTM)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(instagramUtmUrl, "utm")}
                      className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "utm" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === "utm" ? "Скопировано" : "Скопировать URL"}
                    </button>
                  </div>
                  <p className="text-xs font-mono text-slate-700 break-all bg-slate-50 p-2 rounded-lg">
                    {instagramUtmUrl}
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-pink-500" /> Готовый текст поста/Reels для Instagram
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(instagramCaptionTemplate, "caption")}
                      className="px-3 py-1 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "caption" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === "caption" ? "Скопировано!" : "Скопировать текст"}
                    </button>
                  </div>
                  <pre className="text-xs font-sans whitespace-pre-wrap text-slate-700 bg-slate-50 p-3 rounded-lg max-h-40 overflow-y-auto">
                    {instagramCaptionTemplate}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md shadow-orange-500/20"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {item ? "Сохранить изменения" : "Сохранить и опубликовать"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
