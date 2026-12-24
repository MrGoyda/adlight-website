"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AlertCircle,
  Briefcase,
  Calculator,
  Calendar,
  Check,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  MapPin,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import CrmBreadcrumbs from "@/components/ui/CrmBreadcrumbs";
import LeadDetailHeader from "../../_components/detail/LeadDetailHeader";
import LeadDetailTabs from "../../_components/detail/LeadDetailTabs";
import LeadParametersTab from "../../_components/detail/tabs/LeadParametersTab";
import LeadTechSpecTab from "../../_components/detail/tabs/LeadTechSpecTab";
import LeadMediaFilesTab from "../../_components/detail/tabs/LeadMediaFilesTab";
import LeadTimelineTab from "../../_components/detail/tabs/LeadTimelineTab";
import MediaViewerModal from "./MediaViewerModal";
import EstimateModal from "../../_components/EstimateModal";
import DrawerCompanyConvertModal from "../../_components/drawer/DrawerCompanyConvertModal";
import InitialMessageAccordion from "@/components/admin/InitialMessageAccordion";
import PhoneInput from "@/components/ui/PhoneInput";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";
import { useLeadDetailState } from "../../_components/detail/useLeadDetailState";
import { LeadFullDetails } from "../../_types/leadDetailTypes";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { createProjectFromLead } from "../../actions";

interface LeadDetailPageProps {
  lead: LeadFullDetails;
  companies?: any[];
  clients?: any[];
  warehouseItems?: any[];
  supplierPrices?: any[];
}

type DesktopLeadTab = "overview" | "tech" | "files" | "timeline";

export default function LeadDetailPage({
  lead,
  companies = [],
  clients = [],
  warehouseItems = [],
  supplierPrices = [],
}: LeadDetailPageProps) {
  const router = useRouter();
  const [desktopTab, setDesktopTab] = useState<DesktopLeadTab>("overview");
  const [showEstimateModal, setShowEstimateModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  const handleOpenOrCreateProject = async () => {
    triggerHaptic("light");
    if (lead.project?.id || lead.projectId) {
      router.push(`/admin/projects/${lead.project?.id || lead.projectId}`);
      return;
    }
    setIsCreatingProject(true);
    const res = await createProjectFromLead(lead.id);
    setIsCreatingProject(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    if (res.projectId) {
      triggerHaptic("success");
      toast.success(res.created ? "Проект создан" : "Открываю проект");
      router.push(`/admin/projects/${res.projectId}`);
    }
  };

  const state = useLeadDetailState({
    lead,
    clients,
    companies,
    onClose: () => router.push("/admin/leads"),
  });

  // Извлекаем человекочитаемое ТЗ/детали из calcDetails (если пришло от бота или калькулятора)
  const rawCalcSummary = useMemo(() => {
    if (!lead.calcDetails) return "";
    const trimmed = lead.calcDetails.trim();
    if (!trimmed.startsWith("{")) return trimmed;
    try {
      const parsed = JSON.parse(trimmed) as { rawCalcDetails?: string };
      return parsed.rawCalcDetails || "";
    } catch {
      return "";
    }
  }, [lead.calcDetails]);

  const parsedRevenue = parseFloat(state.offeredPrice) || 0;
  const parsedPrepayment = parseFloat(state.prepayment) || 0;
  const balanceRemaining = Math.max(
    0,
    parsedRevenue - (state.isPrepaymentPaid ? parsedPrepayment : 0)
  );

  let paymentPercentage = 0;
  let paymentStatusLabel = "Ожидает аванс";
  let paymentStatusColor = "text-slate-500 bg-slate-100 border-slate-200";
  let progressColor = "bg-slate-300";

  if (state.isBalancePaid) {
    paymentPercentage = 100;
    paymentStatusLabel = "Оплачено 100%";
    paymentStatusColor = "text-emerald-700 bg-emerald-50 border-emerald-200";
    progressColor = "bg-emerald-500";
  } else if (state.isPrepaymentPaid) {
    paymentPercentage =
      parsedRevenue > 0 ? Math.round((parsedPrepayment / parsedRevenue) * 100) || 50 : 50;
    paymentStatusLabel = `Аванс ${paymentPercentage}%`;
    paymentStatusColor = "text-teal-700 bg-teal-50 border-teal-200";
    progressColor = "bg-teal-500";
  }

  const imageFiles = state.files.filter((f) => f.mimeType?.startsWith("image/"));

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-24">
      {/* ── Breadcrumbs и кнопка возврата ── */}
      <div className="flex items-center justify-between gap-3">
        <CrmBreadcrumbs
          items={[
            { label: "CRM", href: "/admin" },
            { label: "Заявки", href: "/admin/leads" },
            { label: lead.name || "Карточка сделки" },
          ]}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isCreatingProject}
            onClick={handleOpenOrCreateProject}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200/70 hover:bg-orange-100 text-orange-700 text-xs font-extrabold transition shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>
              {isCreatingProject
                ? "Создание..."
                : lead.project?.id || lead.projectId
                  ? "Открыть проект"
                  : "Создать проект"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              router.push("/admin/leads");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>К заявкам</span>
          </button>
        </div>
      </div>

      {/* ── Основной контейнер карточки ── */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
        <LeadDetailHeader
          lead={lead}
          rating={state.rating}
          saveStatus={state.saveStatus}
          onRatingChange={state.handleRatingChange}
          onStatusChange={state.handleStatusChange}
          onOpenEstimate={() => setShowEstimateModal(true)}
          onClose={() => router.push("/admin/leads")}
        />

        {/* ─────────────────────────────────────────────────────────────
            МОБИЛЬНЫЙ ВИД (< lg): ТАБЫ
           ───────────────────────────────────────────────────────────── */}
        <div className="lg:hidden">
          <LeadDetailTabs
            activeTab={state.activeTab}
            onChangeTab={state.setActiveTab}
            filesCount={state.files.length}
            activitiesCount={state.activities.length}
          />

          <div className="p-4 pb-20">
            {state.activeTab === "params" && (
              <LeadParametersTab
                name={state.name}
                setName={state.setName}
                phone={state.phone}
                setPhone={state.setPhone}
                address={state.address}
                setAddress={state.setAddress}
                twoGisUrl={state.twoGisUrl}
                setTwoGisUrl={state.setTwoGisUrl}
                appDate={state.appDate}
                setAppDate={state.setAppDate}
                deadline={state.deadline}
                setDeadline={state.setDeadline}
                manager={state.manager}
                setManager={state.setManager}
                offeredPrice={state.offeredPrice}
                setOfferedPrice={state.setOfferedPrice}
                isDiscounted={state.isDiscounted}
                setIsDiscounted={state.setIsDiscounted}
                prepayment={state.prepayment}
                setPrepayment={state.setPrepayment}
                isPrepaymentPaid={state.isPrepaymentPaid}
                setIsPrepaymentPaid={state.setIsPrepaymentPaid}
                isBalancePaid={state.isBalancePaid}
                setIsBalancePaid={state.setIsBalancePaid}
                comment={state.comment}
                setComment={state.setComment}
                status={state.status}
                cancellationReason={state.cancellationReason}
                setCancellationReason={state.setCancellationReason}
                initialMessage={lead.message}
                source={lead.source}
                leadId={lead.id}
                client={state.client}
                clients={clients}
                companies={companies}
                activities={state.activities}
                onAddNote={state.handleAddNote}
                onDeleteActivity={state.handleDeleteActivity}
                isAddingNote={state.isAddingNote}
                onAutoSave={state.autoSaveLead}
                onLinkLeadToClient={state.handleLinkLeadToClient}
                onCreateClientFromLead={state.handleCreateClientFromLead}
                onConvertToCompanyAndProject={state.handleConvertToCompanyAndProject}
              />
            )}

            {state.activeTab === "tech" && (
              <LeadTechSpecTab
                techSpec={state.techSpec}
                setTechSpec={state.setTechSpec}
                onAutoSave={state.autoSaveLead}
                files={state.files}
                onOpenFile={(f) => state.setViewerFile(f)}
              />
            )}

            {state.activeTab === "files" && (
              <LeadMediaFilesTab
                files={state.files}
                onUploadFiles={state.handleUploadFiles}
                onDeleteFile={state.handleDeleteFile}
                onOpenFile={(f) => state.setViewerFile(f)}
                isUploading={state.isUploading}
              />
            )}

            {state.activeTab === "timeline" && (
              <LeadTimelineTab
                checklist={state.checklist}
                onToggleChecklistItem={state.handleToggleChecklistItem}
                activities={state.activities}
                onAddNote={state.handleAddNote}
                onDeleteActivity={state.handleDeleteActivity}
                isAddingNote={state.isAddingNote}
              />
            )}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            ДЕСКТОПНЫЙ ВИД (>= lg): ЧИСТАЯ СТРУКТУРА БЕЗ ШУМА
           ───────────────────────────────────────────────────────────── */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-6 p-6 bg-slate-50/40">
          {/* ── ЛЕВАЯ КОЛОНКА (8 колонок): ВКЛАДКИ + ОБЗОР ── */}
          <div className="lg:col-span-8 space-y-4">
            {/* Сегментированный переключатель вкладок */}
            <div className="inline-flex bg-slate-100 p-1 rounded-2xl border border-slate-200/70">
              {[
                { id: "overview" as const, label: "Основное и суть", icon: UserCheck },
                { id: "tech" as const, label: "Техспецификация", icon: Layers },
                {
                  id: "files" as const,
                  label: `Файлы и фото (${state.files.length})`,
                  icon: ImageIcon,
                },
                {
                  id: "timeline" as const,
                  label: `История и чек-лист (${state.activities.length})`,
                  icon: MessageSquare,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = desktopTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic("light");
                      setDesktopTab(tab.id);
                    }}
                    className={cn(
                      "px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer",
                      active
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-3.5 h-3.5",
                        active ? "text-orange-600" : "text-slate-400"
                      )}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {desktopTab === "overview" && (
              <div className="space-y-4">
                {/* 1. Контакты, адрес и 2GIS */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-orange-500" />
                      Клиент и объект
                    </span>
                    <div className="flex items-center gap-2">
                      {lead.source && (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                          {lead.source}
                        </span>
                      )}
                      {state.client ? (
                        <a
                          href={`/admin/clients?search=${encodeURIComponent(
                            state.client.phone || state.client.name
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-emerald-100 transition"
                        >
                          <span>В базе: {state.client.name}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic("light");
                            state.handleCreateClientFromLead();
                          }}
                          className="px-2.5 py-0.5 rounded-full bg-slate-50 hover:bg-orange-50 border border-slate-200 text-slate-600 hover:text-orange-700 text-[11px] font-bold transition cursor-pointer"
                        >
                          + В базу клиентов
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Имя / Компания
                      </label>
                      <input
                        type="text"
                        value={state.name}
                        onChange={(e) => state.setName(e.target.value)}
                        onBlur={() => state.autoSaveLead({ name: state.name })}
                        className="w-full bg-slate-50/70 border border-slate-200/80 rounded-xl py-2 px-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Телефон
                      </label>
                      <PhoneInput
                        value={state.phone}
                        onChange={(val) => state.setPhone(val)}
                        onBlur={() => state.autoSaveLead({ phone: state.phone })}
                        placeholder="+7 (701) 000-00-00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2.5 items-end">
                    <div className="col-span-6">
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Адрес объекта
                      </label>
                      <input
                        type="text"
                        value={state.address}
                        onChange={(e) => state.setAddress(e.target.value)}
                        onBlur={() => state.autoSaveLead({ address: state.address })}
                        placeholder="г. Астана, ул. Кенесары, 40..."
                        className="w-full bg-slate-50/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none transition"
                      />
                    </div>
                    <div className="col-span-6 flex items-center gap-2">
                      <div className="flex-1">
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          Ссылка 2GIS
                        </label>
                        <input
                          type="url"
                          value={state.twoGisUrl}
                          onChange={(e) => state.setTwoGisUrl(e.target.value)}
                          onBlur={() => state.autoSaveLead({ twoGisUrl: state.twoGisUrl })}
                          placeholder="https://go.2gis.com/..."
                          className="w-full bg-slate-50/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:bg-white focus:border-orange-500 focus:outline-none transition"
                        />
                      </div>
                      {(state.twoGisUrl || state.address) && (
                        <a
                          href={
                            state.twoGisUrl
                              ? state.twoGisUrl
                              : `https://2gis.kz/astana/search/${encodeURIComponent(state.address)}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 px-3 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200/70 text-orange-700 text-xs font-bold inline-flex items-center gap-1 shrink-0 transition"
                        >
                          <span>2GIS</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Заметка менеджера / ТЗ и детали заказа (сразу видно без скролла!) */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-orange-500" />
                      Заметка и суть заказа
                    </span>
                    <button
                      type="button"
                      onClick={() => setDesktopTab("tech")}
                      className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                    >
                      Открыть техспецификацию →
                    </button>
                  </div>

                  <AutoResizeTextarea
                    value={state.comment}
                    onChange={(e) => state.setComment(e.target.value)}
                    onBlur={() => state.autoSaveLead({ comment: state.comment })}
                    rows={2}
                    placeholder="Ключевые детали: что делаем, размеры, договорённости, особенности монтажа..."
                    className="w-full bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3 text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:border-orange-500 focus:outline-none transition"
                  />

                  {rawCalcSummary && (
                    <div className="p-3 rounded-2xl bg-orange-50/50 border border-orange-200/60 text-xs text-slate-700">
                      <span className="text-[10px] font-black uppercase text-orange-700 block mb-0.5">
                        Техзадание / Калькулятор
                      </span>
                      <p className="font-medium whitespace-pre-wrap">{rawCalcSummary}</p>
                    </div>
                  )}

                  {lead.message && (
                    <InitialMessageAccordion message={lead.message} source={lead.source} />
                  )}
                </div>

                {/* 3. Быстрый срез: Превью фото + Последние события */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Мини-галерея */}
                  <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-500" />
                        Фотографии ({state.files.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setDesktopTab("files")}
                        className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                      >
                        Все файлы →
                      </button>
                    </div>
                    {imageFiles.length > 0 ? (
                      <div className="grid grid-cols-4 gap-2">
                        {imageFiles.slice(0, 4).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => state.setViewerFile(f)}
                            className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 hover:opacity-90 transition cursor-pointer"
                          >
                            <img
                              src={f.url}
                              alt={f.name}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 font-medium py-2">
                        Фото пока не загружены
                      </p>
                    )}
                  </div>

                  {/* Последние заметки / действия */}
                  <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-teal-500" />
                        Последние события ({state.activities.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setDesktopTab("timeline")}
                        className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                      >
                        Вся лента →
                      </button>
                    </div>
                    {state.activities.length > 0 ? (
                      <div className="space-y-1.5">
                        {state.activities.slice(0, 3).map((act) => (
                          <div
                            key={act.id}
                            className="text-xs text-slate-700 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-100"
                          >
                            <p className="font-medium line-clamp-1">{act.text}</p>
                            <span className="text-[10px] text-slate-400 font-bold">
                              {act.author || "Система"} •{" "}
                              {new Date(act.createdAt).toLocaleDateString("ru-RU")}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 font-medium py-2">
                        Событий пока нет
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {desktopTab === "tech" && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <LeadTechSpecTab
                  techSpec={state.techSpec}
                  setTechSpec={state.setTechSpec}
                  onAutoSave={state.autoSaveLead}
                  files={state.files}
                  onOpenFile={(f) => state.setViewerFile(f)}
                />
              </div>
            )}

            {desktopTab === "files" && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <LeadMediaFilesTab
                  files={state.files}
                  onUploadFiles={state.handleUploadFiles}
                  onDeleteFile={state.handleDeleteFile}
                  onOpenFile={(f) => state.setViewerFile(f)}
                  isUploading={state.isUploading}
                />
              </div>
            )}

            {desktopTab === "timeline" && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <LeadTimelineTab
                  checklist={state.checklist}
                  onToggleChecklistItem={state.handleToggleChecklistItem}
                  activities={state.activities}
                  onAddNote={state.handleAddNote}
                  onDeleteActivity={state.handleDeleteActivity}
                  isAddingNote={state.isAddingNote}
                />
              </div>
            )}
          </div>

          {/* ── ПРАВАЯ КОЛОНКА (4 колонки): КОМПАКТНЫЙ STICKY ИНСПЕКТОР ── */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4 self-start">
            {/* Финансы */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  Финансы
                </span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-extrabold border",
                    paymentStatusColor
                  )}
                >
                  {paymentStatusLabel}
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={cn("h-full transition-all duration-500 rounded-full", progressColor)}
                  style={{ width: `${paymentPercentage}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-3">
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Сумма сделки (₸)
                  </label>
                  <input
                    type="number"
                    value={state.offeredPrice}
                    onChange={(e) => state.setOfferedPrice(e.target.value)}
                    onBlur={() =>
                      state.autoSaveLead({ offeredPrice: parseFloat(state.offeredPrice) || 0 })
                    }
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 px-3 text-sm font-black text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none transition"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Аванс (₸)
                  </label>
                  <input
                    type="number"
                    value={state.prepayment}
                    onChange={(e) => state.setPrepayment(e.target.value)}
                    onBlur={() =>
                      state.autoSaveLead({ prepayment: parseFloat(state.prepayment) || 0 })
                    }
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-1.5 px-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Остаток
                  </label>
                  <div className="w-full bg-slate-100/80 rounded-xl py-1.5 px-2 text-xs font-black text-slate-700 truncate">
                    {balanceRemaining.toLocaleString("ru")} ₸
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic("medium");
                    const next = !state.isPrepaymentPaid;
                    state.setIsPrepaymentPaid(next);
                    state.autoSaveLead({ isPrepaymentPaid: next });
                  }}
                  className={cn(
                    "py-2 px-2.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer",
                    state.isPrepaymentPaid
                      ? "bg-teal-50 border-teal-300 text-teal-800"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  )}
                >
                  <Check className="w-3.5 h-3.5" /> Аванс
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic("medium");
                    const next = !state.isBalancePaid;
                    state.setIsBalancePaid(next);
                    state.autoSaveLead({ isBalancePaid: next });
                  }}
                  className={cn(
                    "py-2 px-2.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer",
                    state.isBalancePaid
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  )}
                >
                  <Check className="w-3.5 h-3.5" /> 100%
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setShowEstimateModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                <span>Смета и маржа</span>
              </button>
            </div>

            {/* Сроки, ответственный и цех */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3.5">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                Сроки и Цех
              </span>

              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: "ELISEY", label: "Елисей" },
                  { id: "DANIIL", label: "Даниил" },
                  { id: "", label: "—" },
                ].map((m) => (
                  <button
                    key={m.id || "none"}
                    type="button"
                    onClick={() => {
                      triggerHaptic("light");
                      state.setManager(m.id);
                      state.autoSaveLead({ manager: m.id || null });
                    }}
                    className={cn(
                      "flex-1 py-1.5 text-xs font-extrabold rounded-lg transition cursor-pointer",
                      state.manager === m.id
                        ? "bg-white text-orange-600 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Замер
                  </label>
                  <input
                    type="datetime-local"
                    value={state.appDate}
                    onChange={(e) => state.setAppDate(e.target.value)}
                    onBlur={() =>
                      state.autoSaveLead({
                        appointmentDate: state.appDate ? new Date(state.appDate) : null,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-1.5 px-2 text-[11px] font-semibold text-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Дедлайн
                  </label>
                  <input
                    type="date"
                    value={state.deadline}
                    onChange={(e) => state.setDeadline(e.target.value)}
                    onBlur={() =>
                      state.autoSaveLead({
                        deadline: state.deadline ? new Date(state.deadline) : null,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-1.5 px-2 text-[11px] font-semibold text-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setShowConvertModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white font-extrabold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                <span>Передать в цех (Проект)</span>
              </button>

              {state.status === "CANCELLED" && (
                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-[10px] font-extrabold text-rose-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Причина отказа
                  </label>
                  <input
                    type="text"
                    value={state.cancellationReason}
                    onChange={(e) => state.setCancellationReason(e.target.value)}
                    onBlur={() =>
                      state.autoSaveLead({ cancellationReason: state.cancellationReason })
                    }
                    placeholder="Дорого, передумали..."
                    className="w-full bg-rose-50/50 border border-rose-200 rounded-xl py-2 px-3 text-xs font-semibold text-rose-900 focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {state.viewerFile && (
        <MediaViewerModal
          isOpen={Boolean(state.viewerFile)}
          onClose={() => state.setViewerFile(null)}
          files={state.files as any}
          initialFileId={state.viewerFile.id}
        />
      )}

      {showEstimateModal && (
        <EstimateModal
          isOpen={showEstimateModal}
          onClose={() => setShowEstimateModal(false)}
          leadId={lead.id}
          leadName={lead.name}
          initialItems={(lead.estimate?.items as any) || []}
          isStockDeducted={lead.estimate?.isStockDeducted || false}
          warehouseItems={warehouseItems}
          supplierPrices={supplierPrices}
          leads={companies}
          onSaveSuccess={() => router.refresh()}
        />
      )}

      {showConvertModal && (
        <DrawerCompanyConvertModal
          isOpen={showConvertModal}
          activeLead={lead}
          companies={companies}
          onClose={() => setShowConvertModal(false)}
          onConvert={async (data) => {
            await state.handleConvertToCompanyAndProject(
              data.companyName,
              data.binIin,
              data.contactPosition,
              data.projectTitle
            );
          }}
        />
      )}
    </div>
  );
}
