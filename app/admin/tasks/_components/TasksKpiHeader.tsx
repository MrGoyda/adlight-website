"use client";

import React, { memo } from "react";
import { CheckCircle2, Clock, Flame, Layers } from "lucide-react";

interface TasksKpiHeaderProps {
  stats: {
    active: number;
    inProgress: number;
    urgent: number;
    completed: number;
  };
}

export const TasksKpiHeader = memo<TasksKpiHeaderProps>(({ stats }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-400 block">Всего в работе</span>
          <span className="text-lg sm:text-xl font-black text-slate-900 font-mono leading-tight">
            {stats.active}
          </span>
        </div>
        <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
          <Layers className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-400 block">В процессе</span>
          <span className="text-lg sm:text-xl font-black text-orange-600 font-mono leading-tight">
            {stats.inProgress}
          </span>
        </div>
        <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-400 block">Горит / Срочно</span>
          <span
            className={`text-lg sm:text-xl font-black font-mono leading-tight ${
              stats.urgent > 0 ? "text-rose-600" : "text-slate-900"
            }`}
          >
            {stats.urgent}
          </span>
        </div>
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            stats.urgent > 0 ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-400"
          }`}
        >
          <Flame className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-400 block">Выполнено</span>
          <span className="text-lg sm:text-xl font-black text-emerald-600 font-mono leading-tight">
            {stats.completed}
          </span>
        </div>
        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
});

TasksKpiHeader.displayName = "TasksKpiHeader";
