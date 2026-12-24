"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  X, 
  ChevronDown, 
  Calculator, 
  FolderKanban,
  Send, 
  Check, 
  Crown, 
  User, 
  AlertCircle, 
  Loader2,
  MapPin,
  Phone,
  Maximize2
} from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { triggerHaptic } from "@/lib/haptics";
import { LeadStatus, ClientRating } from "@prisma/client";
import { STATUS_MAP } from "../../_data/leadsDictionary";
import { CLIENT_RATINGS, getQuickWhatsAppTemplates } from "../../_data/leadDetailDictionary";
import { Lead } from "../../_types/leadTypes";
import { LeadFullDetails } from "../../_types/leadDetailTypes";
import { getWhatsAppUrl } from "@/lib/phoneUtils";
import { toast } from "@/lib/toast";
import { createProjectFromLead } from "../../actions";
import CustomDropdown, { CustomDropdownOption } from "@/components/ui/CustomDropdown";

interface LeadDetailHeaderProps {
  lead: LeadFullDetails | Lead;
  rating: ClientRating;
  saveStatus?: "idle" | "saving" | "saved" | "error";
  onRatingChange: (newRating: ClientRating) => void;
  onStatusChange: (newStatus: LeadStatus) => void;
  onOpenEstimate: () => void;
  onClose: () => void;
}

const RATING_ICONS: Record<ClientRating, any> = {
  EASY: Crown,
  STANDARD: User,
  PROBLEM: AlertCircle,
};

export default function LeadDetailHeader({
  lead,
  rating,
  saveStatus = "idle",
  onRatingChange,
  onStatusChange,
  onOpenEstimate,
  onClose,
}: LeadDetailHeaderProps) {
  const router = useRouter();
  const [showWhatsAppMenu, setShowWhatsAppMenu] = useState(false);
  const [showRatingMenu, setShowRatingMenu] = useState(false);
  const [isOpeningProject, setIsOpeningProject] = useState(false);

  const projectId = (lead as LeadFullDetails).project?.id || (lead as LeadFullDetails).projectId;

  const handleOpenOrCreateProject = async () => {
    triggerHaptic("light");
    if (projectId) {
      router.push(`/admin/projects/${projectId}`);
      onClose();
      return;
    }
    setIsOpeningProject(true);
    const res = await createProjectFromLead(lead.id);
    setIsOpeningProject(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    if (res.projectId) {
      triggerHaptic("success");
      toast.success(res.created ? "Проект создан" : "Открываю проект");
      router.push(`/admin/projects/${res.projectId}`);
      onClose();
    }
  };

  const whatsappRef = useRef<HTMLDivElement>(null);
  const ratingRef = useRef<HTMLDivElement>(null);

  const statusOptions: CustomDropdownOption[] = Object.entries(STATUS_MAP).map(([key, val]) => ({
    value: key,
    label: val.label,
    color: val.color,
    bg: val.bg,
  }));

  const currentRating = CLIENT_RATINGS[rating] || CLIENT_RATINGS.STANDARD;
  const RatingIcon = RATING_ICONS[rating] || User;
  const quickMessages = getQuickWhatsAppTemplates(lead.name || "Клиент");

  const handleSendWhatsApp = (customText?: string) => {
    triggerHaptic("light");
    const waUrl = getWhatsAppUrl(lead.phone || "", customText);
    if (waUrl) window.open(waUrl, "_blank");
    setShowWhatsAppMenu(false);
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (whatsappRef.current && !whatsappRef.current.contains(e.target as Node)) {
        setShowWhatsAppMenu(false);
      }
      if (ratingRef.current && !ratingRef.current.contains(e.target as Node)) {
        setShowRatingMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  const cleanPhone = (lead.phone || "").replace(/[^0-9+]/g, "");

  return (
    <div className="p-2.5 sm:px-6 sm:py-3.5 border-b border-slate-100 flex items-center justify-between gap-1.5 sm:gap-3 sticky top-0 bg-white z-30 shrink-0">
      {/* Левая часть: Статус + Рейтинг + Индикатор сохранения */}
      <div className="flex items-center gap-1.5 min-w-0 shrink">
        {/* Интерактивный этап сделки (Кастомный Apple Dropdown) */}
        <CustomDropdown
          value={lead.status}
          onChange={(val) => onStatusChange(val as LeadStatus)}
          options={statusOptions}
          variant="pill"
          label="Этап сделки"
        />

        {/* Рейтинг клиента */}
        <div className="relative shrink-0" ref={ratingRef}>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setShowRatingMenu((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] sm:text-xs font-black shadow-2xs transition cursor-pointer active:scale-95 ${currentRating.badgeClass}`}
            title="Оценка сложности клиента"
          >
            <RatingIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">{currentRating.shortLabel}</span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>

          {showRatingMenu && (
            <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2 w-auto sm:w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
              <span className="block px-2.5 py-1 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Категория клиента
              </span>
              {Object.values(CLIENT_RATINGS).map((r) => {
                const Icon = RATING_ICONS[r.value] || User;
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => {
                      triggerHaptic("medium");
                      onRatingChange(r.value);
                      setShowRatingMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between transition cursor-pointer ${
                      rating === r.value ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-slate-600" />
                      <span>{r.label}</span>
                    </span>
                    {rating === r.value && <Check className="w-3.5 h-3.5 text-orange-600 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Индикатор автосохранения */}
        {saveStatus === "saving" && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin text-amber-600" />
            <span>Сохранение...</span>
          </span>
        )}
        {saveStatus === "saved" && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 animate-in fade-in duration-150">
            <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
            <span>Сохранено</span>
          </span>
        )}
      </div>

      {/* Правая часть: Звонок, WhatsApp, Смета, Развернуть, Закрыть */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        
        {/* Прямой звонок по телефону */}
        {(lead.twoGisUrl || lead.address) && (
          <a
            href={
              lead.twoGisUrl
                ? lead.twoGisUrl
                : `https://2gis.kz/astana/search/${encodeURIComponent(lead.address || "")}`
            }
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic("light")}
            className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-extrabold text-xs transition cursor-pointer border border-orange-200/70 active:scale-95 shadow-2xs"
            title={lead.twoGisUrl ? "Открыть точный маршрут в 2GIS" : `Найти в 2GIS: ${lead.address}`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">2GIS</span>
          </a>
        )}

        {cleanPhone && (
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => triggerHaptic("light")}
            className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-xs transition cursor-pointer border border-blue-200/60 active:scale-95 shadow-2xs"
            title={`Позвонить клиенту: ${lead.phone}`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Звонок</span>
          </a>
        )}

        {/* Кнопка WhatsApp с шаблонами */}
        <div className="relative" ref={whatsappRef}>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setShowWhatsAppMenu((prev) => !prev);
            }}
            className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs transition cursor-pointer shadow-md shadow-emerald-500/20 active:scale-95"
            title="Быстрый WhatsApp"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
            <ChevronDown className="w-3 h-3 opacity-80 hidden sm:inline" />
          </button>

          {showWhatsAppMenu && (
            <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
              <span className="block px-3 py-1 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Быстрые шаблоны
              </span>
              {quickMessages.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendWhatsApp(m.text)}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition flex items-center justify-between gap-2"
                >
                  <span className="truncate">{m.title}</span>
                  <Send className="w-3 h-3 text-emerald-500 shrink-0" />
                </button>
              ))}
              <div className="pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleSendWhatsApp()}
                  className="w-full text-center px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black transition"
                >
                  Открыть пустой чат
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Кнопка Проекта */}
        <button
          type="button"
          disabled={isOpeningProject}
          onClick={handleOpenOrCreateProject}
          className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-extrabold text-xs transition cursor-pointer shadow-xs active:scale-95"
          title={projectId ? "Открыть проект заказа" : "Создать проект из этой заявки"}
        >
          <FolderKanban className="w-3.5 h-3.5 text-orange-400" />
          <span className="hidden sm:inline">
            {isOpeningProject ? "..." : projectId ? "Проект" : "+ Проект"}
          </span>
        </button>

        {/* Кнопка сметы */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onOpenEstimate();
          }}
          className="flex items-center gap-1 p-2 sm:px-3 sm:py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs transition cursor-pointer shadow-md shadow-orange-500/20 active:scale-95"
          title="Открыть смету"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Смета</span>
        </button>

        {/* Открыть в отдельном окне / на весь экран */}
        {lead.id && (
          <a
            href={`/admin/leads/${lead.id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic("light")}
            className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            title="Открыть на отдельной странице (2 колонки)"
          >
            <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
        )}

        {/* Крестик закрытия */}
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer active:scale-90"
          title="Закрыть (Esc)"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
}
