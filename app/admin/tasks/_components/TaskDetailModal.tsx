"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  Calendar, 
  User, 
  DollarSign, 
  Check, 
  Plus, 
  Trash2, 
  Phone, 
  Compass, 
  ExternalLink,
  MapPin,
  Briefcase,
  AlertCircle
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { 
  updateTaskDetails, 
  addSubtask, 
  toggleSubtask, 
  deleteSubtask, 
  deleteTask 
} from "../actions";
import { 
  CrmTaskItem, 
  TaskStatus, 
  TaskStage, 
  TaskPriority, 
  PartnerName,
  TeamMemberSimple
} from "../_types/taskTypes";
import { TASKS_DICTIONARY } from "../_data/tasksDictionary";
import { STAGE_CONFIG, PRIORITY_CONFIG } from "../_data/stageConfig";
import BottomSheet from "@/components/ui/BottomSheet";

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: CrmTaskItem | null;
  teamMembers?: TeamMemberSimple[];
  onOpenExpenseModal: (task: CrmTaskItem) => void;
  onSuccess: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: "Учредитель",
  ADMIN: "Администратор",
  MANAGER: "Менеджер",
  MASTER: "Мастер цеха",
  INSTALLER: "Монтажник",
  WORKER: "Цех",
};

export default function TaskDetailModal({
  isOpen,
  onClose,
  task,
  teamMembers = [],
  onOpenExpenseModal,
  onSuccess,
}: TaskDetailModalProps) {
  const dict = TASKS_DICTIONARY;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [stage, setStage] = useState<TaskStage>("GENERAL");
  const [priority, setPriority] = useState<TaskPriority>("NORMAL");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setStatus(task.status);
      setStage(task.stage);
      setPriority(task.priority);
      setAssigneeId(task.assigneeId || "");
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "");
      setSubtasks(task.subtasks || []);
    }
  }, [task]);

  if (!task) return null;

  const stageMeta = STAGE_CONFIG[stage] || STAGE_CONFIG.GENERAL;
  const StageIcon = stageMeta.icon;

  const handleToggleSubtask = async (subtaskId: string) => {
    triggerHaptic("light");
    const target = subtasks.find((s) => s.id === subtaskId);
    if (!target) return;

    const nextCompleted = !target.isCompleted;
    setSubtasks((prev) =>
      prev.map((s) => (s.id === subtaskId ? { ...s, isCompleted: nextCompleted } : s))
    );

    const res = await toggleSubtask(subtaskId, nextCompleted);
    if (!res.success && "error" in res) {
      toast.error(res.error);
      setSubtasks(task.subtasks);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim() || isAddingSubtask) return;
    setIsAddingSubtask(true);
    triggerHaptic("light");

    try {
      const res = await addSubtask(task.id, newSubtaskTitle.trim());
      if (res.success && res.data) {
        setSubtasks((prev) => [
          ...prev,
          {
            id: res.data!.id,
            title: newSubtaskTitle.trim(),
            isCompleted: false,
            order: prev.length,
            taskId: task.id,
            createdAt: new Date().toISOString(),
          },
        ]);
        setNewSubtaskTitle("");
      } else if ("error" in res) {
        toast.error(res.error);
      }
    } finally {
      setIsAddingSubtask(false);
    }
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    triggerHaptic("warning");
    setSubtasks((prev) => prev.filter((s) => s.id !== subtaskId));
    const res = await deleteSubtask(subtaskId);
    if (!res.success && "error" in res) {
      toast.error(res.error);
      setSubtasks(task.subtasks);
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Укажите название задачи");
      return;
    }

    setIsSubmitting(true);
    triggerHaptic("medium");

    try {
      const res = await updateTaskDetails({
        id: task.id,
        title: title.trim(),
        description: description.trim() || null,
        status,
        stage,
        priority,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        leadId: task.leadId,
      });

      if (!res.success && "error" in res) {
        toast.error(res.error);
      } else {
        toast.success("Изменения сохранены");
        onSuccess();
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async () => {
    triggerHaptic("warning");
    if (!window.confirm("Удалить задачу без возможности восстановления?")) return;

    setIsSubmitting(true);
    try {
      const res = await deleteTask(task.id);
      if (!res.success && "error" in res) {
        toast.error(res.error);
      } else {
        toast.success(dict.toasts.deleted);
        onSuccess();
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-xl"
      desktopVariant="modal"
      desktopWidth="sm:w-[560px]"
    >
      <form onSubmit={handleSaveDetails} className="p-4 sm:p-6 space-y-5 max-h-[88vh] overflow-y-auto no-scrollbar">
        {/* ── ШАПКА КАРТОЧКИ: СТАТУС, ЭТАП И ЗАКРЫТИЕ ── */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${stageMeta.badgeBg} ${stageMeta.badgeText} ${stageMeta.badgeBorder}`}>
              <StageIcon className="w-3.5 h-3.5" />
              <span>{dict.kanbanStages[stage] || stage}</span>
            </span>

            {/* Статус задачи */}
            <div className="inline-flex bg-slate-100 p-0.5 rounded-xl text-xs font-black">
              <button
                type="button"
                onClick={() => { triggerHaptic("light"); setStatus("TODO"); }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  status === "TODO" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                К выполнению
              </button>
              <button
                type="button"
                onClick={() => { triggerHaptic("light"); setStatus("IN_PROGRESS"); }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  status === "IN_PROGRESS" ? "bg-white text-orange-700 shadow-2xs" : "text-slate-500 hover:text-orange-700"
                }`}
              >
                В работе
              </button>
              <button
                type="button"
                onClick={() => { triggerHaptic("light"); setStatus("DONE"); }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  status === "DONE" ? "bg-emerald-600 text-white shadow-2xs" : "text-slate-500 hover:text-emerald-700"
                }`}
              >
                Готово
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── НАЗВАНИЕ ЗАДАЧИ ── */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            Название задачи
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-base sm:text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-orange-500 transition"
          />
        </div>

        {/* ── КАРТОЧКА СВЯЗАННОГО ЗАКАЗА / КЛИЕНТА (ЕСЛИ ПРИВЯЗАН) ── */}
        {task.lead && (
          <div className="bg-slate-50/80 rounded-2xl p-3.5 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Briefcase className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span className="text-xs font-black text-slate-900 truncate">
                  Заказ: {task.lead.name}
                </span>
              </div>
              <a
                href={`/admin/leads?search=${encodeURIComponent(task.lead.name)}`}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-extrabold text-orange-600 hover:text-orange-700 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>В CRM</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {task.lead.address && (
              <div className="flex items-start gap-1.5 text-xs text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="font-semibold leading-snug">{task.lead.address}</span>
              </div>
            )}

            {/* Быстрые действия логистики */}
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {task.lead.phone && (
                <a
                  href={`tel:${task.lead.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200/80 text-xs font-bold transition cursor-pointer active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{task.lead.phone}</span>
                </a>
              )}

              {task.lead.address && (
                <a
                  href={`https://2gis.kz/search/${encodeURIComponent(task.lead.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-800 border border-slate-200/80 text-xs font-bold transition cursor-pointer active:scale-95"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-600" />
                  <span>Открыть в 2ГИС</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* ── ПАРАМЕТРЫ: ЭТАП, ПРИОРИТЕТ, ИСПОЛНИТЕЛЬ, ДЕДЛАЙН ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              {dict.modals.stageLabel}
            </label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as TaskStage)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-orange-500 transition"
            >
              {Object.entries(dict.kanbanStages).map(([st, name]) => (
                <option key={st} value={st}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              {dict.modals.priorityLabel}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-orange-500 transition"
            >
              {Object.entries(dict.priorities).map(([pr, name]) => (
                <option key={pr} value={pr}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              {dict.modals.assigneeLabel}
            </label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-orange-500 transition"
            >
              <option value="">Не назначен (Общая)</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({ROLE_LABELS[m.role] || m.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              {dict.modals.dueDateLabel}
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-orange-500 transition"
            />
          </div>
        </div>

        {/* ── ТЕХНИЧЕСКОЕ ОПИСАНИЕ / ТЗ / ПРИМЕЧАНИЯ ── */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            {dict.modals.descLabel}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={dict.modals.descPlaceholder}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-base sm:text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500 transition resize-none"
          />
        </div>

        {/* ── ЧЕК-ЛИСТ ПОДЗАДАЧ ЦЕХА ── */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-700">
              Чек-лист задачи ({subtasks.filter((s) => s.isCompleted).length}/{subtasks.length})
            </label>
          </div>

          <div className="space-y-1.5">
            {subtasks.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
              >
                <div
                  onClick={() => handleToggleSubtask(s.id)}
                  className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                >
                  <div
                    className={`w-4 h-4 rounded-md border flex items-center justify-center transition shrink-0 ${
                      s.isCompleted
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {s.isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                  <span
                    className={`font-semibold leading-snug truncate ${
                      s.isCompleted ? "line-through text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {s.title}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteSubtask(s.id)}
                  aria-label="Удалить подпункт"
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Инпут добавления нового подпункта */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Добавить пункт в чек-лист (Enter)..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-base sm:text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
            />
            <button
              type="button"
              disabled={isAddingSubtask || !newSubtaskTitle.trim()}
              onClick={handleAddSubtask}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              Добавить
            </button>
          </div>
        </div>

        {/* ── ФИНАНСОВЫЙ БЛОК: СЕБЕСТОИМОСТЬ И СПИСАНИЕ ── */}
        <div className="bg-slate-50/70 rounded-2xl p-3.5 border border-slate-200/80 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-[11px] font-bold text-slate-400">
              Фактический расход по задаче
            </div>
            <div className="text-sm font-black font-mono text-slate-900">
              {task.actualCost && task.actualCost > 0 
                ? `${task.actualCost.toLocaleString("ru-RU")} ₸` 
                : "0 ₸"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenExpenseModal(task);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 text-xs font-black shadow-2xs transition cursor-pointer active:scale-95"
          >
            <DollarSign className="w-3.5 h-3.5 text-rose-600" />
            <span>Списать расход</span>
          </button>
        </div>

        {/* ── НИЖНЯЯ ПАНЕЛЬ ДЕЙСТВИЙ: СОХРАНИТЬ И УДАЛИТЬ ── */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleDeleteTask}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Удалить задачу</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs shadow-md shadow-orange-600/25 active:scale-95 transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Сохранение..." : dict.modals.saveChangesBtn}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
