"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import {
  CrmTaskItem,
  TaskFilterAssignee,
  TaskFilterDue,
  TaskFilterStage,
  TasksViewMode,
  TaskStage,
  TeamMemberSimple,
} from "../_types/taskTypes";
import { sendDailyTasksDigestToTelegram } from "../actions";
import TasksTabBar from "./TasksTabBar";
import { TasksToolbar } from "./TasksToolbar";
import { TasksKpiHeader } from "./TasksKpiHeader";
import TasksAgendaView from "./views/TasksAgendaView";
import TasksByOrderView from "./views/TasksByOrderView";
import TasksKanbanView from "./views/TasksKanbanView";
import TasksCalendarView from "./views/TasksCalendarView";

const TaskQuickCreateModal = dynamic(() => import("./TaskQuickCreateModal"), {
  ssr: false,
});
const TaskExpenseModal = dynamic(() => import("./TaskExpenseModal"), {
  ssr: false,
});
const TaskDetailModal = dynamic(() => import("./TaskDetailModal"), {
  ssr: false,
});

interface TasksDashboardProps {
  tasks: CrmTaskItem[];
  leads: { id: string; name: string; phone: string; address?: string | null }[];
  accounts: { id: string; name: string; balance: number }[];
  categories: { id: string; name: string }[];
  teamMembers?: TeamMemberSimple[];
}

export default function TasksDashboard({
  tasks = [],
  leads = [],
  accounts = [],
  categories = [],
  teamMembers = [],
}: TasksDashboardProps) {
  const router = useRouter();

  const [viewMode, setViewMode] = useState<TasksViewMode>("AGENDA");
  const [assigneeFilter, setAssigneeFilter] = useState<TaskFilterAssignee>("ALL");
  const [stageFilter, setStageFilter] = useState<TaskFilterStage>("ALL");
  const [dueFilter, setDueFilter] = useState<TaskFilterDue>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSendingDigest, setIsSendingDigest] = useState(false);

  // Модальные окна
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStage, setCreateDefaultStage] = useState<TaskStage>("GENERAL");
  const [expenseTask, setExpenseTask] = useState<CrmTaskItem | null>(null);
  const [detailTask, setDetailTask] = useState<CrmTaskItem | null>(null);

  // Чтение начального режима/этапа из URL при монтировании
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get("view") as TasksViewMode | null;
    if (v && ["AGENDA", "BY_ORDER", "KANBAN", "CALENDAR"].includes(v)) {
      setViewMode(v);
    }
    const s = params.get("stage") as TaskFilterStage | null;
    if (s) setStageFilter(s);
  }, []);

  const handleChangeView = useCallback((nextView: TasksViewMode) => {
    setViewMode(nextView);
    const url = new URL(window.location.href);
    url.searchParams.set("view", nextView);
    window.history.replaceState({}, "", url.toString());
  }, []);

  const handleStageFilterChange = useCallback((nextStage: TaskFilterStage) => {
    setStageFilter(nextStage);
    const url = new URL(window.location.href);
    if (nextStage === "ALL") {
      url.searchParams.delete("stage");
    } else {
      url.searchParams.set("stage", nextStage);
    }
    window.history.replaceState({}, "", url.toString());
  }, []);

  // Сводные KPI метрики центра задач O(N)
  const stats = useMemo(() => {
    let active = 0;
    let inProgress = 0;
    let urgent = 0;
    let completed = 0;

    const now = Date.now();

    for (const t of tasks) {
      if (t.status === "DONE") {
        completed++;
        continue;
      }

      active++;
      if (t.status === "IN_PROGRESS") {
        inProgress++;
      }

      const dueTime = t.dueDate ? new Date(t.dueDate).getTime() : null;
      const isOverdue = dueTime !== null && dueTime < now;
      if (t.priority === "URGENT" || isOverdue) {
        urgent++;
      }
    }

    return { active, inProgress, urgent, completed };
  }, [tasks]);

  // Единая фильтрация для всех 4 видов
  const filteredTasks = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).getTime();
    const q = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      if (assigneeFilter === "UNASSIGNED") {
        if (task.assigneeId || task.assignee) return false;
      } else if (assigneeFilter !== "ALL") {
        const matchesUser =
          task.assigneeId === assigneeFilter ||
          task.assigneeUser?.id === assigneeFilter ||
          task.assigneeUser?.name === assigneeFilter ||
          task.assignee === assigneeFilter;
        if (!matchesUser) return false;
      }

      if (stageFilter !== "ALL" && task.stage !== stageFilter) {
        return false;
      }

      if (dueFilter !== "ALL") {
        const dueTime = task.dueDate ? new Date(task.dueDate).getTime() : null;
        if (dueFilter === "URGENT") {
          const isOverdue = dueTime !== null && task.status !== "DONE" && dueTime < now.getTime();
          if (task.priority !== "URGENT" && !isOverdue) return false;
        } else if (dueFilter === "TODAY") {
          if (!task.dueDate || new Date(task.dueDate).toDateString() !== todayStr) {
            return false;
          }
        } else if (dueFilter === "WEEK") {
          if (dueTime === null || dueTime > weekEnd) return false;
        }
      }

      if (q) {
        const hay = [
          task.title,
          task.description || "",
          task.lead?.name || "",
          task.lead?.address || "",
          task.assigneeUser?.name || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [tasks, assigneeFilter, stageFilter, dueFilter, searchQuery]);

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const handleSendDigest = useCallback(async () => {
    setIsSendingDigest(true);
    try {
      const res = await sendDailyTasksDigestToTelegram();
      if (res.success) {
        toast.success(`План цеха (${res.count || 0} задач) отправлен в Telegram`);
      } else if ("error" in res) {
        toast.error(res.error);
      }
    } finally {
      setIsSendingDigest(false);
    }
  }, []);

  const handleOpenCreateForStage = useCallback((stage: TaskStage) => {
    setCreateDefaultStage(stage);
    setIsCreateOpen(true);
  }, []);

  const handleOpenExpenseModal = useCallback((task: CrmTaskItem) => {
    setExpenseTask(task);
  }, []);

  const handleOpenDetailModal = useCallback((task: CrmTaskItem) => {
    setDetailTask(task);
  }, []);

  const handleCloseCreateModal = useCallback(() => {
    setIsCreateOpen(false);
  }, []);

  const handleCloseExpenseModal = useCallback(() => {
    setExpenseTask(null);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setDetailTask(null);
  }, []);

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-16">
      {/* ── СВОДКА И KPI ЦЕХА ── */}
      <TasksKpiHeader stats={stats} />

      {/* ── ТАБ-БАР РЕЖИМОВ ПЛАНИРОВАНИЯ ── */}
      <TasksTabBar
        currentTab={viewMode}
        onChangeTab={handleChangeView}
        onOpenCreate={() => {
          setCreateDefaultStage("GENERAL");
          setIsCreateOpen(true);
        }}
        onSendDigest={handleSendDigest}
        isSendingDigest={isSendingDigest}
      />

      {/* ── ФИЛЬТРЫ ПО ИСПОЛНИТЕЛЮ, ЭТАПУ, СРОКУ И ПОИСКУ ── */}
      <TasksToolbar
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        stageFilter={stageFilter}
        onStageFilterChange={handleStageFilterChange}
        dueFilter={dueFilter}
        onDueFilterChange={setDueFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        teamMembers={teamMembers}
      />

      {/* ── РЕЖИМ 1: ФОКУС ДНЯ ── */}
      {viewMode === "AGENDA" && (
        <TasksAgendaView
          tasks={filteredTasks}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── РЕЖИМ 2: ПО ЗАКАЗАМ ── */}
      {viewMode === "BY_ORDER" && (
        <TasksByOrderView
          tasks={filteredTasks}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── РЕЖИМ 3: КАНБАН ЦЕХА ── */}
      {viewMode === "KANBAN" && (
        <TasksKanbanView
          tasks={filteredTasks}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenQuickCreate={handleOpenCreateForStage}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── РЕЖИМ 4: КАЛЕНДАРЬ ВЫЕЗДОВ ── */}
      {viewMode === "CALENDAR" && (
        <TasksCalendarView
          tasks={filteredTasks}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── ЛЕНИВАЯ МОДАЛКА КАРТОЧКИ ЗАДАЧИ ── */}
      {detailTask && (
        <TaskDetailModal
          isOpen={Boolean(detailTask)}
          onClose={handleCloseDetailModal}
          task={detailTask}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onSuccess={handleRefresh}
        />
      )}

      {/* ── ЛЕНИВАЯ МОДАЛКА СОЗДАНИЯ ── */}
      {isCreateOpen && (
        <TaskQuickCreateModal
          isOpen={isCreateOpen}
          onClose={handleCloseCreateModal}
          leads={leads}
          teamMembers={teamMembers}
          defaultStage={createDefaultStage}
          onSuccess={handleRefresh}
        />
      )}

      {/* ── ЛЕНИВАЯ МОДАЛКА СПИСАНИЯ РАСХОДА ── */}
      {expenseTask && (
        <TaskExpenseModal
          isOpen={Boolean(expenseTask)}
          onClose={handleCloseExpenseModal}
          task={expenseTask}
          accounts={accounts}
          categories={categories}
          onSuccess={handleRefresh}
        />
      )}
    </div>
  );
}
