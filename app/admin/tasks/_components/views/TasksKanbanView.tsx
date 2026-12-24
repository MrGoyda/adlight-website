"use client";

import React, { useState, useMemo, useCallback } from "react";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { updateTaskStage } from "../../actions";
import { 
  CrmTaskItem, 
  TaskStage, 
  TaskFilterAssignee,
  TeamMemberSimple
} from "../../_types/taskTypes";
import { TASKS_DICTIONARY } from "../../_data/tasksDictionary";
import { TasksToolbar } from "../TasksToolbar";
import { KanbanColumn } from "./KanbanColumn";

interface TasksKanbanViewProps {
  tasks: CrmTaskItem[];
  teamMembers?: TeamMemberSimple[];
  onOpenExpenseModal: (task: CrmTaskItem) => void;
  onOpenQuickCreate: (stage: TaskStage) => void;
  onOpenDetailModal?: (task: CrmTaskItem) => void;
  onRefresh: () => void;
}

const KANBAN_STAGES: readonly TaskStage[] = [
  "MEASUREMENT",
  "SUPPLY",
  "PRODUCTION",
  "ASSEMBLY",
  "INSTALLATION",
  "HANDOVER",
] as const;

export default function TasksKanbanView({
  tasks,
  teamMembers = [],
  onOpenExpenseModal,
  onOpenQuickCreate,
  onOpenDetailModal,
  onRefresh,
}: TasksKanbanViewProps) {
  const dict = TASKS_DICTIONARY;
  const [assigneeFilter, setAssigneeFilter] = useState<TaskFilterAssignee>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Фильтрация по исполнителю и поисковому запросу
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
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

  // Группировка активных задач по колонкам O(N)
  const tasksByStage = useMemo(() => {
    const map: Record<TaskStage, CrmTaskItem[]> = {
      MEASUREMENT: [],
      SUPPLY: [],
      DESIGN: [],
      PRODUCTION: [],
      ASSEMBLY: [],
      INSTALLATION: [],
      REPAIR: [],
      HANDOVER: [],
      GENERAL: [],
    };

    for (const t of filteredTasks) {
      if (t.status !== "DONE" && map[t.stage]) {
        map[t.stage].push(t);
      }
    }

    return map;
  }, [filteredTasks]);

  const handleMoveStage = useCallback(async (taskId: string, nextStage: TaskStage) => {
    triggerHaptic("medium");
    const res = await updateTaskStage(taskId, nextStage);
    if (!res.success && "error" in res) {
      toast.error(res.error);
    } else {
      toast.success(dict.toasts.stageUpdated);
      onRefresh();
    }
  }, [dict.toasts.stageUpdated, onRefresh]);

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* ── ЕДИНЫЙ ПЕРЕИСПОЛЬЗУЕМЫЙ ТУЛБАР ── */}
      <TasksToolbar
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        teamMembers={teamMembers}
      />

      {/* ── ГОРИЗОНТАЛЬНАЯ КАНБАН-ДОСКА (6 КОЛОНОК) ── */}
      <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-6 pt-1 items-start snap-x snap-mandatory">
        {KANBAN_STAGES.map((stageKey, colIdx) => {
          const stageTasks = tasksByStage[stageKey] || [];
          const prevStage = colIdx > 0 ? KANBAN_STAGES[colIdx - 1] : null;
          const nextStage = colIdx < KANBAN_STAGES.length - 1 ? KANBAN_STAGES[colIdx + 1] : null;

          return (
            <KanbanColumn
              key={stageKey}
              stageKey={stageKey}
              tasks={stageTasks}
              prevStage={prevStage}
              nextStage={nextStage}
              onMoveStage={handleMoveStage}
              onOpenQuickCreate={onOpenQuickCreate}
              onOpenExpenseModal={onOpenExpenseModal}
              onOpenDetailModal={onOpenDetailModal}
              onRefresh={onRefresh}
            />
          );
        })}
      </div>
    </div>
  );
}
