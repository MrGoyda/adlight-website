"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FolderKanban,
  Layers,
  List,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import { TaskStage, TaskStatus } from "@prisma/client";
import { CrmTaskItem } from "../_types/taskTypes";
import { STAGE_CONFIG, WORKSHOP_STAGES } from "../_data/stageConfig";
import { createTask, updateTaskStatus } from "../actions";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import TaskSidePeek from "./TaskSidePeek";

interface TasksDashboardProps {
  tasks: CrmTaskItem[];
  leads?: { id: string; name: string; phone: string; address?: string | null }[];
  projects?: { id: string; title: string; status?: string }[];
}

type GroupByMode = "NONE" | "STAGE" | "PROJECT";

export default function TasksDashboard({
  tasks: initialTasks = [],
  leads = [],
  projects = [],
}: TasksDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tasks, setTasks] = useState<CrmTaskItem[]>(initialTasks);
  const [stageFilter, setStageFilter] = useState<"ALL" | TaskStage>("ALL");
  const [groupBy, setGroupBy] = useState<GroupByMode>("NONE");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(() =>
    searchParams.get("task")
  );

  const openTaskPeek = (taskId: string | null) => {
    setSelectedTaskId(taskId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (taskId) {
        url.searchParams.set("task", taskId);
      } else {
        url.searchParams.delete("task");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  // Быстрое inline-создание одной строкой
  const [quickTitle, setQuickTitle] = useState("");
  const [quickStage, setQuickStage] = useState<TaskStage>("PRODUCTION");
  const [quickDueDate, setQuickDueDate] = useState("");
  const [quickProjectId, setQuickProjectId] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  // Realtime-обновление при параллельной работе команды
  const lastRefreshRef = useRef<number>(0);
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const safeRefresh = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current > 1200) {
        lastRefreshRef.current = now;
        router.refresh();
      }
    };

    const channel = supabase
      .channel("tasks-live-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "CrmTask" }, safeRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "LeadActivity" }, safeRefresh)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  useEffect(() => {
    if (stageFilter !== "ALL") {
      setQuickStage(stageFilter);
    }
  }, [stageFilter]);

  // Нормализация legacy ASSEMBLY -> PRODUCTION при фильтрации/группировке
  const normalizeStage = (st: TaskStage): TaskStage => {
    if (st === "ASSEMBLY") return "PRODUCTION";
    return st;
  };

  const activeCountsByStage = useMemo(() => {
    const counts: Record<string, number> = { ALL: 0 };
    for (const t of tasks) {
      if (t.status === TaskStatus.DONE || t.status === TaskStatus.CANCELLED) continue;
      counts.ALL += 1;
      const key = normalizeStage(t.stage);
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (stageFilter !== "ALL" && normalizeStage(t.stage) !== stageFilter) {
        return false;
      }
      if (q) {
        const hay = [
          t.title,
          t.description || "",
          t.project?.title || "",
          t.lead?.name || "",
          t.lead?.address || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, stageFilter, searchQuery]);

  const activeTasks = useMemo(
    () => filteredTasks.filter((t) => t.status !== TaskStatus.DONE),
    [filteredTasks]
  );

  const completedTasks = useMemo(
    () => filteredTasks.filter((t) => t.status === TaskStatus.DONE),
    [filteredTasks]
  );

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  // Группировка активных задач
  const groupedActiveTasks = useMemo(() => {
    if (groupBy === "NONE") {
      return [{ key: "all", label: "", tasks: activeTasks }];
    }

    if (groupBy === "STAGE") {
      const groups: { key: string; label: string; tasks: CrmTaskItem[] }[] = [];
      for (const st of WORKSHOP_STAGES) {
        const items = activeTasks.filter((t) => normalizeStage(t.stage) === st.id);
        if (items.length > 0) {
          groups.push({ key: st.id, label: st.label, tasks: items });
        }
      }
      const other = activeTasks.filter(
        (t) => !WORKSHOP_STAGES.some((s) => s.id === normalizeStage(t.stage))
      );
      if (other.length > 0) {
        groups.push({ key: "OTHER", label: "Прочее", tasks: other });
      }
      return groups;
    }

    // По проектам
    const map = new Map<string, { key: string; label: string; tasks: CrmTaskItem[] }>();
    for (const t of activeTasks) {
      const gKey = t.projectId
        ? `proj:${t.projectId}`
        : t.leadId
          ? `lead:${t.leadId}`
          : "none";
      const gLabel =
        t.project?.title || t.lead?.name || "Общие задачи цеха (без проекта)";
      const existing = map.get(gKey);
      if (existing) {
        existing.tasks.push(t);
      } else {
        map.set(gKey, { key: gKey, label: gLabel, tasks: [t] });
      }
    }
    return Array.from(map.values());
  }, [activeTasks, groupBy]);

  const handleToggleDone = async (task: CrmTaskItem, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("light");
    const nextStatus =
      task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: nextStatus,
              completedAt:
                nextStatus === TaskStatus.DONE ? new Date().toISOString() : null,
            }
          : t
      )
    );

    const res = await updateTaskStatus(task.id, nextStatus);
    if (!res.success) {
      toast.error(res.error || "Не удалось обновить статус");
      router.refresh();
      return;
    }
    triggerHaptic("success");
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTitle.trim();
    if (!clean || isCreating) return;

    setIsCreating(true);
    triggerHaptic("light");

    const res = await createTask({
      title: clean,
      stage: quickStage,
      dueDate: quickDueDate || undefined,
      projectId: quickProjectId || undefined,
    });

    setIsCreating(false);
    if (!res.success || !res.data) {
      toast.error(res.success ? "Ошибка создания" : res.error);
      return;
    }

    setQuickTitle("");
    setQuickDueDate("");
    setTasks((prev) => [res.data as CrmTaskItem, ...prev]);
    triggerHaptic("success");
  };

  const renderTaskRow = (task: CrmTaskItem) => {
    const isDone = task.status === TaskStatus.DONE;
    const stageMeta = STAGE_CONFIG[normalizeStage(task.stage)] || STAGE_CONFIG.GENERAL;
    const doneSubs = task.subtasks.filter((s) => s.isCompleted).length;
    const commentsCount = task.activities?.length || 0;
    const contextLabel = task.project?.title || task.lead?.name || null;

    return (
      <div
        key={task.id}
        onClick={() => {
          triggerHaptic("light");
          openTaskPeek(task.id);
        }}
        className={cn(
          "group flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border transition cursor-pointer",
          isDone
            ? "bg-slate-50/60 border-slate-200/50 opacity-70 hover:opacity-100"
            : "bg-white border-slate-200/80 hover:border-orange-300/80 shadow-[0_2px_10px_rgba(0,0,0,0.015)]"
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => handleToggleDone(task, e)}
            className="shrink-0 cursor-pointer text-slate-300 hover:text-orange-500 transition"
            title={isDone ? "Вернуть в работу" : "Выполнить"}
          >
            {isDone ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={cn(
                  "text-sm font-bold truncate",
                  isDone ? "line-through text-slate-400" : "text-slate-900"
                )}
              >
                {task.title}
              </span>

              {task.subtasks.length > 0 && (
                <span className="text-[11px] font-bold text-slate-400">
                  {doneSubs}/{task.subtasks.length}
                </span>
              )}

              {commentsCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                  <MessageSquare className="w-3 h-3" />
                  {commentsCount}
                </span>
              )}
            </div>

            {task.description && !isDone && (
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {task.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {contextLabel && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] font-bold text-slate-600 max-w-[180px] truncate">
              <FolderKanban className="w-3 h-3 text-orange-500 shrink-0" />
              <span className="truncate">{contextLabel}</span>
            </span>
          )}

          {task.dueDate && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] font-bold text-slate-600">
              <Calendar className="w-3 h-3 text-slate-400" />
              {new Date(task.dueDate).toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
              })}
            </span>
          )}

          <span
            className={cn(
              "px-2.5 py-1 rounded-xl text-[11px] font-extrabold border",
              stageMeta.badgeBg,
              stageMeta.badgeText,
              stageMeta.badgeBorder
            )}
          >
            {stageMeta.label}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-20 select-none">
      {/* ── ЛЁГКАЯ ШАПКА ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Задачи цеха
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Активных: <span className="font-bold text-slate-800">{activeCountsByStage.ALL}</span>
          </p>
        </div>

        {/* Поиск + Переключатель группировки */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск задач..."
              className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-orange-500 w-44 sm:w-56"
            />
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-0.5 flex items-center gap-0.5">
            {[
              { id: "NONE" as const, label: "Список", icon: List },
              { id: "STAGE" as const, label: "Этапы", icon: Layers },
              { id: "PROJECT" as const, label: "Проекты", icon: FolderKanban },
            ].map((g) => {
              const Icon = g.icon;
              const active = groupBy === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setGroupBy(g.id);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer",
                    active
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Icon className="w-3 h-3" />
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── ФИЛЬТРЫ ПО НАПРАВЛЕНИЯМ ЦЕХА ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            setStageFilter("ALL");
          }}
          className={cn(
            "px-3.5 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5",
            stageFilter === "ALL"
              ? "bg-orange-500 text-white shadow-xs"
              : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50"
          )}
        >
          Все
          <span
            className={cn(
              "px-1.5 py-0.5 rounded-full text-[10px]",
              stageFilter === "ALL" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
            )}
          >
            {activeCountsByStage.ALL || 0}
          </span>
        </button>

        {WORKSHOP_STAGES.map((st) => {
          const active = stageFilter === st.id;
          const count = activeCountsByStage[st.id] || 0;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setStageFilter(st.id);
              }}
              className={cn(
                "px-3.5 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5",
                active
                  ? "bg-orange-500 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50"
              )}
            >
              {st.label}
              {count > 0 && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-full text-[10px]",
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── БЫСТРОЕ INLINE-ДОБАВЛЕНИЕ ЗАДАЧИ ── */}
      <form
        onSubmit={handleQuickCreate}
        className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-[0_6px_20px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0 px-2">
          <Plus className="w-4 h-4 text-orange-500 shrink-0" />
          <input
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Новая задача... (нажмите Enter)"
            className="w-full text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-400 bg-transparent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={quickStage}
            onChange={(e) => setQuickStage(e.target.value as TaskStage)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
          >
            {WORKSHOP_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            value={quickProjectId}
            onChange={(e) => setQuickProjectId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-600 outline-none max-w-[160px] truncate cursor-pointer"
          >
            <option value="">Без проекта</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={quickDueDate}
            onChange={(e) => setQuickDueDate(e.target.value)}
            title="Необязательный дедлайн"
            className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-600 outline-none"
          />

          <button
            type="submit"
            disabled={isCreating || !quickTitle.trim()}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white font-extrabold text-xs px-4 py-1.5 rounded-xl transition cursor-pointer"
          >
            Добавить
          </button>
        </div>
      </form>

      {/* ── СПИСОК / ГРУППЫ АКТИВНЫХ ЗАДАЧ ── */}
      {activeTasks.length === 0 ? (
        <div className="bg-white p-10 text-center rounded-3xl border border-slate-200/80 text-xs text-slate-400">
          Активных задач нет. Добавьте новую задачу строкой выше или через Telegram-бота.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedActiveTasks.map((group) => (
            <div key={group.key} className="space-y-2">
              {group.label && (
                <div className="flex items-center gap-2 px-1">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                    {group.label}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {group.tasks.length}
                  </span>
                </div>
              )}

              <div className="space-y-2">{group.tasks.map(renderTaskRow)}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── СКРЫТЫЕ ВЫПОЛНЕННЫЕ ЗАДАЧИ ── */}
      {completedTasks.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setShowCompleted((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500 hover:text-slate-800 transition cursor-pointer px-1"
          >
            {showCompleted ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            Выполненные ({completedTasks.length})
          </button>

          {showCompleted && (
            <div className="space-y-2 mt-2.5">
              {completedTasks.map(renderTaskRow)}
            </div>
          )}
        </div>
      )}

      {/* ── NOTION SIDE PEEK (РЕДАКТИРОВАНИЕ И ТУДУ-ЛИСТ) ── */}
      <AnimatePresence>
        {selectedTask && (
          <TaskSidePeek
            key={selectedTask.id}
            task={selectedTask}
            projects={projects}
            leads={leads}
            onClose={() => openTaskPeek(null)}
            onOptimisticUpdate={(updated) => {
              setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            }}
            onOptimisticDelete={(taskId) => {
              setTasks((prev) => prev.filter((t) => t.id !== taskId));
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
