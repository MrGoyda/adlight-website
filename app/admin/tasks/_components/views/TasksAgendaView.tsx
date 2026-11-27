"use client";

import React, { useState, useMemo } from "react";
import { 
  Flame, 
  Calendar, 
  Layers, 
  CheckCircle2, 
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { 
  CrmTaskItem, 
  TaskFilterAssignee,
  TeamMemberSimple
} from "../../_types/taskTypes";
import { TASKS_DICTIONARY } from "../../_data/tasksDictionary";
import { TasksToolbar } from "../TasksToolbar";
import TaskCard from "../TaskCard";

interface TasksAgendaViewProps {
  tasks: CrmTaskItem[];
  teamMembers?: TeamMemberSimple[];
  onOpenExpenseModal: (task: CrmTaskItem) => void;
  onOpenDetailModal?: (task: CrmTaskItem) => void;
  onRefresh: () => void;
}

export default function TasksAgendaView({
  tasks,
  teamMembers = [],
  onOpenExpenseModal,
  onOpenDetailModal,
  onRefresh,
}: TasksAgendaViewProps) {
  const dict = TASKS_DICTIONARY;

  const [assigneeFilter, setAssigneeFilter] = useState<TaskFilterAssignee>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);

  // Фильтрация
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // 1. Фильтр исполнителя
      if (assigneeFilter !== "ALL") {
        if (assigneeFilter === "UNASSIGNED") {
          if (t.assigneeId || t.assignee) return false;
        } else {
          const matchId = t.assigneeId === assigneeFilter;
          const matchLegacy = t.assignee === assigneeFilter;
          const matchUserName = t.assigneeUser?.name === assigneeFilter;
          if (!matchId && !matchLegacy && !matchUserName) return false;
        }
      }

      // 2. Поиск
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchLead = (t.lead?.name || "").toLowerCase().includes(q);
        const matchAddress = (t.lead?.address || "").toLowerCase().includes(q);
        if (!matchTitle && !matchLead && !matchAddress) return false;
      }

      return true;
    });
  }, [tasks, assigneeFilter, searchQuery]);

  // Разделение по секциям за 1 проход O(N)
  const { urgentTasks, upcomingTasks, noDateTasks, completedTasks } = useMemo(() => {
    const urgent: CrmTaskItem[] = [];
    const upcoming: CrmTaskItem[] = [];
    const noDate: CrmTaskItem[] = [];
    const done: CrmTaskItem[] = [];

    const now = new Date();
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();

    for (const t of filteredTasks) {
      if (t.status === "DONE") {
        done.push(t);
        continue;
      }

      if (!t.dueDate) {
        noDate.push(t);
        continue;
      }

      const dueTime = new Date(t.dueDate).getTime();
      if (dueTime <= todayEnd || t.priority === "URGENT") {
        urgent.push(t);
      } else {
        upcoming.push(t);
      }
    }

    return {
      urgentTasks: urgent,
      upcomingTasks: upcoming,
      noDateTasks: noDate,
      completedTasks: done,
    };
  }, [filteredTasks]);

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* ── ТУЛБАР: ФИЛЬТР ИСПОЛНИТЕЛЯ И ПОИСК ── */}
      <TasksToolbar
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        teamMembers={teamMembers}
        extraRightAction={
          completedTasks.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setShowCompleted(!showCompleted);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-black transition cursor-pointer shrink-0 ${
                showCompleted
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {showCompleted ? "Скрыть архив" : `Архив (${completedTasks.length})`}
              </span>
            </button>
          ) : undefined
        }
      />

      {/* ── 1. СЕКЦИЯ: ГОРИТ СЕГОДНЯ И ПРОСРОЧЕНО ── */}
      {urgentTasks.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Flame className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h3 className="text-xs sm:text-sm font-black text-rose-950 uppercase tracking-wider">
              {dict.agendaSections.urgentToday} ({urgentTasks.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {urgentTasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                onOpenExpenseModal={onOpenExpenseModal}
                onOpenDetailModal={onOpenDetailModal}
                onRefresh={onRefresh}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── 2. СЕКЦИЯ: ПРЕДСТОЯЩИЕ НА ЭТОЙ НЕДЕЛЕ ── */}
      {upcomingTasks.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 px-1">
            <div className="w-6 h-6 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
              {dict.agendaSections.upcoming} ({upcomingTasks.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingTasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                onOpenExpenseModal={onOpenExpenseModal}
                onOpenDetailModal={onOpenDetailModal}
                onRefresh={onRefresh}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── 3. СЕКЦИЯ: БЕЗ ДАТЫ / В ОЧЕРЕДИ ── */}
      {noDateTasks.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 px-1">
            <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
              <Layers className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h3 className="text-xs sm:text-sm font-black text-slate-700 uppercase tracking-wider">
              {dict.agendaSections.noDate} ({noDateTasks.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {noDateTasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                onOpenExpenseModal={onOpenExpenseModal}
                onOpenDetailModal={onOpenDetailModal}
                onRefresh={onRefresh}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── 4. СЕКЦИЯ: ВЫПОЛНЕННЫЕ ЗАДАЧИ ── */}
      {showCompleted && completedTasks.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-slate-200/80">
          <div className="flex items-center gap-2 px-1">
            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h3 className="text-xs sm:text-sm font-black text-emerald-950 uppercase tracking-wider">
              {dict.agendaSections.completed} ({completedTasks.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 opacity-75">
            {completedTasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                onOpenExpenseModal={onOpenExpenseModal}
                onOpenDetailModal={onOpenDetailModal}
                onRefresh={onRefresh}
              />
            ))}
          </div>
        </div>
      )}

      {/* ПУСТОЙ ЭКРАН */}
      {urgentTasks.length === 0 && upcomingTasks.length === 0 && noDateTasks.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-2xs">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h4 className="font-extrabold text-base text-slate-900">
            {dict.agendaSections.emptyAgenda}
          </h4>
        </div>
      )}
    </div>
  );
}
