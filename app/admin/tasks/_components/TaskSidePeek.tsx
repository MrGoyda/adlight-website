"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderKanban,
  Link2,
  MapPin,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { TaskStage, TaskStatus } from "@prisma/client";
import { CrmTaskItem } from "../_types/taskTypes";
import { STAGE_CONFIG, WORKSHOP_STAGES } from "../_data/stageConfig";
import {
  addSubtask,
  addTaskComment,
  deleteSubtask,
  deleteTask,
  toggleSubtask,
  updateTaskDetails,
  updateTaskStatus,
} from "../actions";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface TaskSidePeekProps {
  task: CrmTaskItem | null;
  projects: { id: string; title: string }[];
  leads: { id: string; name: string; phone: string }[];
  onClose: () => void;
  onOptimisticUpdate: (updated: CrmTaskItem) => void;
  onOptimisticDelete: (taskId: string) => void;
}

export default function TaskSidePeek({
  task,
  projects,
  leads,
  onClose,
  onOptimisticUpdate,
  onOptimisticDelete,
}: TaskSidePeekProps) {
  const router = useRouter();

  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [stage, setStage] = useState<TaskStage>(task?.stage || "PRODUCTION");
  const [dueDate, setDueDate] = useState<string>(
    task?.dueDate ? task.dueDate.slice(0, 10) : ""
  );
  const [projectId, setProjectId] = useState<string>(task?.projectId || "");
  const [leadId, setLeadId] = useState<string>(task?.leadId || "");
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [commentText, setCommentText] = useState("");
  const [saveLabel, setSaveLabel] = useState<"idle" | "saving" | "saved">("idle");
  const [isSendingComment, setIsSendingComment] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!task) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [task, onClose]);

  if (!task) return null;

  const isDone = task.status === TaskStatus.DONE;
  const stageMeta = STAGE_CONFIG[stage] || STAGE_CONFIG.GENERAL;

  const persistFields = async (overrides?: {
    title?: string;
    description?: string;
    stage?: TaskStage;
    dueDate?: string;
    projectId?: string;
    leadId?: string;
  }) => {
    const nextTitle = (overrides?.title ?? title).trim() || task.title;
    const nextDesc = overrides?.description ?? description;
    const nextStage = overrides?.stage ?? stage;
    const nextDue = overrides?.dueDate !== undefined ? overrides.dueDate : dueDate;
    const nextProjectId = overrides?.projectId !== undefined ? overrides.projectId : projectId;
    const nextLeadId = overrides?.leadId !== undefined ? overrides.leadId : leadId;

    setSaveLabel("saving");
    const linkedProject = projects.find((p) => p.id === nextProjectId) || null;
    const linkedLead = leads.find((l) => l.id === nextLeadId) || null;

    onOptimisticUpdate({
      ...task,
      title: nextTitle,
      description: nextDesc.trim() || null,
      stage: nextStage,
      dueDate: nextDue ? new Date(nextDue).toISOString() : null,
      projectId: nextProjectId || null,
      project: linkedProject ? { id: linkedProject.id, title: linkedProject.title } : null,
      leadId: nextLeadId || null,
      lead: linkedLead
        ? { id: linkedLead.id, name: linkedLead.name, phone: linkedLead.phone }
        : null,
    });

    const res = await updateTaskDetails({
      id: task.id,
      title: nextTitle,
      description: nextDesc.trim() || null,
      status: task.status,
      priority: task.priority,
      stage: nextStage,
      dueDate: nextDue || null,
      projectId: nextProjectId || null,
      leadId: nextLeadId || null,
    });

    if (!res.success) {
      toast.error(res.error || "Ошибка сохранения");
      setSaveLabel("idle");
      return;
    }

    setSaveLabel("saved");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => setSaveLabel("idle"), 1500);
  };

  const handleToggleDone = async () => {
    triggerHaptic("light");
    const nextStatus = isDone ? TaskStatus.TODO : TaskStatus.DONE;
    onOptimisticUpdate({
      ...task,
      status: nextStatus,
      completedAt: nextStatus === TaskStatus.DONE ? new Date().toISOString() : null,
    });
    const res = await updateTaskStatus(task.id, nextStatus);
    if (!res.success) {
      toast.error(res.error || "Не удалось обновить статус");
      return;
    }
    triggerHaptic("success");
    router.refresh();
  };

  const handleSetQuickDate = (daysFromToday: number | null) => {
    triggerHaptic("light");
    if (daysFromToday === null) {
      setDueDate("");
      persistFields({ dueDate: "" });
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    const iso = d.toISOString().slice(0, 10);
    setDueDate(iso);
    persistFields({ dueDate: iso });
  };

  const handleToggleSubtask = async (subId: string, current: boolean) => {
    triggerHaptic("light");
    onOptimisticUpdate({
      ...task,
      subtasks: task.subtasks.map((s) =>
        s.id === subId ? { ...s, isCompleted: !current } : s
      ),
    });
    const res = await toggleSubtask(subId, !current);
    if (!res.success) {
      toast.error(res.error || "Ошибка обновления пункта");
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSubtaskTitle.trim();
    if (!clean) return;
    triggerHaptic("light");
    setNewSubtaskTitle("");

    const tempId = `temp-${Date.now()}`;
    onOptimisticUpdate({
      ...task,
      subtasks: [
        ...task.subtasks,
        {
          id: tempId,
          createdAt: new Date().toISOString(),
          title: clean,
          isCompleted: false,
          order: task.subtasks.length,
          taskId: task.id,
        },
      ],
    });

    const res = await addSubtask(task.id, clean);
    if (!res.success) {
      toast.error(res.error || "Не удалось добавить пункт");
      return;
    }
    triggerHaptic("success");
    router.refresh();
  };

  const handleDeleteSubtask = async (subId: string) => {
    triggerHaptic("light");
    onOptimisticUpdate({
      ...task,
      subtasks: task.subtasks.filter((s) => s.id !== subId),
    });
    const res = await deleteSubtask(subId);
    if (!res.success) {
      toast.error(res.error || "Не удалось удалить пункт");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean || isSendingComment) return;
    setIsSendingComment(true);
    triggerHaptic("light");

    const res = await addTaskComment(task.id, clean);
    setIsSendingComment(false);
    if (!res.success || !res.data) {
      toast.error(res.success ? "Ошибка" : res.error);
      return;
    }

    setCommentText("");
    triggerHaptic("success");
    onOptimisticUpdate({
      ...task,
      activities: [res.data, ...(task.activities || [])],
    });
  };

  const handleDeleteTask = async () => {
    triggerHaptic("light");
    onOptimisticDelete(task.id);
    onClose();
    const res = await deleteTask(task.id);
    if (!res.success) {
      toast.error(res.error || "Не удалось удалить задачу");
      router.refresh();
      return;
    }
    toast.success("Задача удалена");
  };

  const handleCopyLink = async () => {
    triggerHaptic("light");
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/admin/tasks?task=${task.id}`
        : `https://crm.adlight.kz/tasks?task=${task.id}`;
    try {
      await navigator.clipboard.writeText(url);
      triggerHaptic("success");
      toast.success("Ссылка на задачу скопирована");
    } catch {
      toast.error("Не удалось скопировать ссылку");
    }
  };

  const doneCount = task.subtasks.filter((s) => s.isCompleted).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-slate-900/25 backdrop-blur-[2px]"
    >
      <div className="hidden sm:block flex-1" onClick={onClose} />
      <div className="sm:hidden fixed inset-0 -z-10" onClick={onClose} />

      <motion.aside
        initial={{ x: "100%", y: 0 }}
        animate={{ x: 0, y: 0 }}
        exit={{ x: "100%", y: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 34, mass: 0.9 }}
        className="w-full sm:max-w-xl bg-white h-[90vh] sm:h-full rounded-t-3xl sm:rounded-none shadow-2xl border-t sm:border-t-0 sm:border-l border-slate-200/80 flex flex-col overflow-hidden"
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>
        {/* Верхняя панель */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleDone}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 cursor-pointer",
                isDone
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700"
              )}
            >
              <Check className="w-3.5 h-3.5" />
              {isDone ? "Выполнено" : "Завершить"}
            </button>

            <span className="text-[11px] font-medium text-slate-400">
              {saveLabel === "saving"
                ? "Сохранение..."
                : saveLabel === "saved"
                  ? "Сохранено"
                  : ""}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-2 rounded-xl text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition cursor-pointer"
              title="Скопировать ссылку на задачу"
            >
              <Link2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleDeleteTask}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              title="Удалить задачу"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              title="Закрыть (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Основное тело с прокруткой */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Заголовок как в Notion */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              if (title.trim() && title.trim() !== task.title) {
                persistFields({ title });
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            placeholder="Название задачи..."
            className={cn(
              "w-full text-xl font-black text-slate-900 outline-none bg-transparent placeholder:text-slate-300",
              isDone && "line-through text-slate-400"
            )}
          />

          {/* Свойства задачи (Notion Properties) */}
          <div className="space-y-3 text-xs border-y border-slate-100 py-4">
            {/* Этап цеха */}
            <div className="flex items-center gap-3">
              <span className="w-24 text-slate-400 font-semibold shrink-0">Этап</span>
              <div className="flex flex-wrap gap-1.5">
                {WORKSHOP_STAGES.map((st) => {
                  const active = stage === st.id;
                  const meta = STAGE_CONFIG[st.id];
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic("light");
                        setStage(st.id);
                        persistFields({ stage: st.id });
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-lg font-bold transition cursor-pointer border text-[11px]",
                        active
                          ? cn(meta.badgeBg, meta.badgeText, meta.badgeBorder)
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Дедлайн (необязательный) */}
            <div className="flex items-center gap-3">
              <span className="w-24 text-slate-400 font-semibold shrink-0 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Дедлайн
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetQuickDate(null)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg font-bold text-[11px] border cursor-pointer transition",
                    !dueDate
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                  )}
                >
                  Без срока
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickDate(0)}
                  className="px-2.5 py-1 rounded-lg font-bold text-[11px] border bg-white text-slate-600 border-slate-200 hover:bg-orange-50 hover:text-orange-700 cursor-pointer transition"
                >
                  Сегодня
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickDate(1)}
                  className="px-2.5 py-1 rounded-lg font-bold text-[11px] border bg-white text-slate-600 border-slate-200 hover:bg-orange-50 hover:text-orange-700 cursor-pointer transition"
                >
                  Завтра
                </button>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    persistFields({ dueDate: e.target.value });
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Проект */}
            <div className="flex items-center gap-3">
              <span className="w-24 text-slate-400 font-semibold shrink-0 flex items-center gap-1">
                <FolderKanban className="w-3.5 h-3.5" /> Проект
              </span>
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <select
                  value={projectId}
                  onChange={(e) => {
                    setProjectId(e.target.value);
                    persistFields({ projectId: e.target.value });
                  }}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 truncate"
                >
                  <option value="">Без проекта (общая задача)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                {projectId && (
                  <button
                    type="button"
                    onClick={() => router.push(`/admin/projects/${projectId}`)}
                    className="p-1.5 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition cursor-pointer shrink-0"
                    title="Открыть проект"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Заявка / Лид */}
            <div className="flex items-center gap-3">
              <span className="w-24 text-slate-400 font-semibold shrink-0">Заявка</span>
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <select
                  value={leadId}
                  onChange={(e) => {
                    setLeadId(e.target.value);
                    persistFields({ leadId: e.target.value });
                  }}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 truncate"
                >
                  <option value="">Не привязана</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.phone})
                    </option>
                  ))}
                </select>
                {leadId && (
                  <button
                    type="button"
                    onClick={() => router.push(`/admin/leads/${leadId}`)}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer shrink-0"
                    title="Открыть заявку"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Быстрый доступ к 2GIS и файлам проекта/лида */}
          {(task.project?.twoGisUrl || task.lead?.twoGisUrl || task.project?.address || task.lead?.address || (task.project?.files && task.project.files.length > 0)) && (
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-2.5">
              {(task.project?.address || task.lead?.address || task.project?.twoGisUrl || task.lead?.twoGisUrl) && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 font-medium inline-flex items-center gap-1.5 min-w-0 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{task.project?.address || task.lead?.address || "Объект"}</span>
                  </span>
                  {(task.project?.twoGisUrl || task.lead?.twoGisUrl) && (
                    <a
                      href={task.project?.twoGisUrl || task.lead?.twoGisUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 font-extrabold hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      2GIS <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {task.project?.files && task.project.files.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Paperclip className="w-3 h-3" /> Файлы проекта ({task.project.files.length})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {task.project.files.map((f) => {
                      const isImg = f.mimeType?.startsWith("image/");
                      return (
                        <a
                          key={f.id}
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group bg-white rounded-xl border border-slate-200/80 hover:border-orange-300 overflow-hidden transition flex flex-col"
                        >
                          {isImg ? (
                            <img
                              src={f.url}
                              alt={f.name}
                              className="w-full h-20 object-cover bg-slate-100 group-hover:scale-105 transition duration-200"
                            />
                          ) : (
                            <div className="w-full h-14 bg-slate-100/70 flex items-center justify-center text-[10px] font-black text-orange-600 uppercase">
                              {f.name.split(".").pop() || "FILE"}
                            </div>
                          )}
                          <span className="px-2 py-1 text-[10px] font-semibold text-slate-700 truncate block">
                            {f.name}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Инструкция / Описание */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400 block">
              Инструкция / Заметка ({stageMeta.label})
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if ((description || "") !== (task.description || "")) {
                  persistFields({ description });
                }
              }}
              placeholder="Напишите размеры, материалы, адрес, ссылки или инструкцию для цеха..."
              className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-orange-500 focus:bg-white transition resize-y leading-relaxed"
            />
          </div>

          {/* Туду-лист (чек-лист подпунктов) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Туду-лист ({doneCount}/{task.subtasks.length})
              </span>
            </div>

            <div className="space-y-1.5">
              {task.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 group py-1 px-2 rounded-xl hover:bg-slate-50 transition"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleSubtask(sub.id, sub.isCompleted)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {sub.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 group-hover:text-orange-500 shrink-0" />
                    )}
                    <span
                      className={cn(
                        "text-xs font-medium truncate",
                        sub.isCompleted ? "line-through text-slate-400" : "text-slate-800"
                      )}
                    >
                      {sub.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteSubtask(sub.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition cursor-pointer"
                    title="Удалить пункт"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="flex items-center gap-2 pt-1">
              <Plus className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              <input
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Добавить пункт и нажать Enter..."
                className="flex-1 bg-transparent border-b border-slate-200 focus:border-orange-500 py-1.5 text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400"
              />
            </form>
          </div>

          {/* Комментарии к задаче */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Комментарии ({task.activities?.length || 0})
            </span>

            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Быстрый комментарий..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-orange-500 focus:bg-white transition"
              />
              <button
                type="submit"
                disabled={isSendingComment || !commentText.trim()}
                className="p-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white transition cursor-pointer shrink-0"
                title="Отправить"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {task.activities && task.activities.length > 0 && (
              <div className="space-y-2">
                {task.activities.map((act) => (
                  <div
                    key={act.id}
                    className="bg-slate-50 p-3 rounded-2xl border border-slate-200/60 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                      <span className="text-slate-700 font-bold">{act.author || "Система"}</span>
                      <span>{new Date(act.createdAt).toLocaleString("ru-RU")}</span>
                    </div>
                    <p className="text-xs text-slate-800 whitespace-pre-wrap">{act.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}
