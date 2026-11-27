"use client";

import React, { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { 
  CrmTaskItem, 
  TasksViewMode, 
  TaskStage,
  TeamMemberSimple
} from "../_types/taskTypes";
import TasksTabBar from "./TasksTabBar";
import { TasksKpiHeader } from "./TasksKpiHeader";
import TasksAgendaView from "./views/TasksAgendaView";
import TasksKanbanView from "./views/TasksKanbanView";
import TasksCalendarView from "./views/TasksCalendarView";

// Ленивые модальные окна
const TaskQuickCreateModal = dynamic(() => import("./TaskQuickCreateModal"), { ssr: false });
const TaskExpenseModal = dynamic(() => import("./TaskExpenseModal"), { ssr: false });
const TaskDetailModal = dynamic(() => import("./TaskDetailModal"), { ssr: false });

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

  // Модальные окна
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStage, setCreateDefaultStage] = useState<TaskStage>("GENERAL");
  const [expenseTask, setExpenseTask] = useState<CrmTaskItem | null>(null);
  const [detailTask, setDetailTask] = useState<CrmTaskItem | null>(null);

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

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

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
        onChangeTab={setViewMode}
        onOpenCreate={() => {
          setCreateDefaultStage("GENERAL");
          setIsCreateOpen(true);
        }}
      />

      {/* ── РЕЖИМ 1: ФОКУС ДНЯ (THINGS 3 STYLE) ── */}
      {viewMode === "AGENDA" && (
        <TasksAgendaView
          tasks={tasks}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── РЕЖИМ 2: КАНБАН ЦЕХА (LINEAR STYLE) ── */}
      {viewMode === "KANBAN" && (
        <TasksKanbanView
          tasks={tasks}
          teamMembers={teamMembers}
          onOpenExpenseModal={handleOpenExpenseModal}
          onOpenQuickCreate={handleOpenCreateForStage}
          onOpenDetailModal={handleOpenDetailModal}
          onRefresh={handleRefresh}
        />
      )}

      {/* ── РЕЖИМ 3: КАЛЕНДАРЬ ВЫЕЗДОВ (TIMELINE) ── */}
      {viewMode === "CALENDAR" && (
        <TasksCalendarView
          tasks={tasks}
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
