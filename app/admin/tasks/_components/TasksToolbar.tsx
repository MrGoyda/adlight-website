"use client";

import React, { memo } from "react";
import { Search, X } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { TaskFilterAssignee, TeamMemberSimple } from "../_types/taskTypes";
import { TASKS_DICTIONARY } from "../_data/tasksDictionary";

interface TasksToolbarProps {
  assigneeFilter: TaskFilterAssignee;
  onAssigneeFilterChange: (val: TaskFilterAssignee) => void;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  teamMembers?: TeamMemberSimple[];
  extraRightAction?: React.ReactNode;
}

export const TasksToolbar = memo<TasksToolbarProps>(({
  assigneeFilter,
  onAssigneeFilterChange,
  searchQuery,
  onSearchQueryChange,
  teamMembers = [],
  extraRightAction,
}) => {
  const dict = TASKS_DICTIONARY;

  return (
    <div className="bg-white rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      {/* ── ФИЛЬТР ПО ИСПОЛНИТЕЛЯМ ── */}
      <div className="inline-flex bg-slate-100 p-1 rounded-2xl select-none max-w-full overflow-x-auto no-scrollbar shrink-0 gap-0.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onAssigneeFilterChange("ALL");
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
            assigneeFilter === "ALL"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Все
        </button>

        {teamMembers.map((m) => {
          const isSelected = assigneeFilter === m.id || assigneeFilter === m.name;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                onAssigneeFilterChange(m.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
                isSelected
                  ? "bg-white text-orange-700 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {m.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onAssigneeFilterChange("UNASSIGNED");
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
            assigneeFilter === "UNASSIGNED"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Без исполнителя
        </button>
      </div>

      {/* ── ПОИСК И ДОПОЛНИТЕЛЬНЫЕ ДЕЙСТВИЯ ── */}
      <div className="flex items-center gap-2 flex-1 max-w-md justify-end">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder={dict.header.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-9 pr-8 py-2 text-base sm:text-xs font-semibold text-slate-900 focus:bg-white focus:border-orange-500 outline-none transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              aria-label="Очистить поиск"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded-full cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {extraRightAction}
      </div>
    </div>
  );
});

TasksToolbar.displayName = "TasksToolbar";
