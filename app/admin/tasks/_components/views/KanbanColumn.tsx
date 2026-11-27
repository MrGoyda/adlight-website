"use client";

import React, { memo } from "react";
import { Plus, ArrowLeft, ArrowRight } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { CrmTaskItem, TaskStage } from "../../_types/taskTypes";
import { TASKS_DICTIONARY } from "../../_data/tasksDictionary";
import { STAGE_CONFIG } from "../../_data/stageConfig";
import TaskCard from "../TaskCard";

interface KanbanColumnProps {
  stageKey: TaskStage;
  tasks: CrmTaskItem[];
  prevStage: TaskStage | null;
  nextStage: TaskStage | null;
  onMoveStage: (taskId: string, nextStage: TaskStage) => void;
  onOpenQuickCreate: (stage: TaskStage) => void;
  onOpenExpenseModal: (task: CrmTaskItem) => void;
  onOpenDetailModal?: (task: CrmTaskItem) => void;
  onRefresh: () => void;
}

export const KanbanColumn = memo<KanbanColumnProps>(({
  stageKey,
  tasks,
  prevStage,
  nextStage,
  onMoveStage,
  onOpenQuickCreate,
  onOpenExpenseModal,
  onOpenDetailModal,
  onRefresh,
}) => {
  const dict = TASKS_DICTIONARY;
  const stageMeta = STAGE_CONFIG[stageKey] || STAGE_CONFIG.GENERAL;
  const StageIcon = stageMeta.icon;

  return (
    <div className="w-72 sm:w-80 shrink-0 bg-slate-50/80 rounded-3xl p-3 border border-slate-200/80 space-y-3 snap-start flex flex-col max-h-[75vh]">
      {/* Шапка колонки */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${stageMeta.badgeBg} ${stageMeta.badgeText} ${stageMeta.badgeBorder}`}
          >
            <StageIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-black text-xs text-slate-900 leading-tight">
              {dict.kanbanStages[stageKey]}
            </h4>
            <span className="text-[10px] text-slate-400 font-bold block">
              {dict.stageDescriptions[stageKey]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-slate-200/80 text-slate-700 text-[10px] font-black flex items-center justify-center">
            {tasks.length}
          </span>
          <button
            type="button"
            onClick={() => onOpenQuickCreate(stageKey)}
            className="w-6 h-6 rounded-lg bg-white hover:bg-orange-50 hover:text-orange-600 text-slate-400 border border-slate-200/80 flex items-center justify-center transition shadow-2xs cursor-pointer"
            title="Быстро добавить задачу на этот этап"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Список карточек со скроллом */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 no-scrollbar min-h-[120px]">
        {tasks.map((task) => (
          <div key={task.id} className="relative group/card">
            <TaskCard
              task={task}
              onOpenExpenseModal={onOpenExpenseModal}
              onOpenDetailModal={onOpenDetailModal}
              onRefresh={onRefresh}
            />

            {/* Быстрые стрелочки перевода этапа */}
            <div className="absolute right-2.5 bottom-2.5 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center gap-1 bg-white/95 backdrop-blur-md px-1.5 py-1 rounded-xl shadow-md border border-slate-200/90 z-10">
              {prevStage && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveStage(task.id, prevStage);
                  }}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition"
                  title={`Вернуть на: ${dict.kanbanStages[prevStage]}`}
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
              )}
              {nextStage && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveStage(task.id, nextStage);
                  }}
                  className="p-1 rounded-lg hover:bg-orange-50 text-slate-500 hover:text-orange-600 transition"
                  title={`Перевести на: ${dict.kanbanStages[nextStage]}`}
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="py-8 text-center border-2 border-dashed border-slate-200/80 rounded-2xl">
            <p className="text-[11px] font-bold text-slate-400">Нет задач на этапе</p>
          </div>
        )}
      </div>
    </div>
  );
});

KanbanColumn.displayName = "KanbanColumn";
