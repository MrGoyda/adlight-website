"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Briefcase, ExternalLink, MapPin, Phone, Wrench } from "lucide-react";
import { CrmTaskItem } from "../../_types/taskTypes";
import TaskCard from "../TaskCard";

interface TasksByOrderViewProps {
  tasks: CrmTaskItem[];
  onOpenExpenseModal: (task: CrmTaskItem) => void;
  onOpenDetailModal: (task: CrmTaskItem) => void;
  onRefresh: () => void;
}

interface OrderGroup {
  leadId: string;
  leadName: string;
  phone: string;
  address?: string | null;
  twoGisUrl?: string | null;
  deadline?: string | null;
  tasks: CrmTaskItem[];
  completedCount: number;
  totalExpense: number;
}

export default function TasksByOrderView({
  tasks,
  onOpenExpenseModal,
  onOpenDetailModal,
  onRefresh,
}: TasksByOrderViewProps) {
  const { orderGroups, generalTasks } = useMemo(() => {
    const groupsMap = new Map<string, OrderGroup>();
    const general: CrmTaskItem[] = [];

    for (const task of tasks) {
      if (!task.leadId || !task.lead) {
        general.push(task);
        continue;
      }

      const existing = groupsMap.get(task.leadId);
      if (existing) {
        existing.tasks.push(task);
        if (task.status === "DONE") existing.completedCount += 1;
        existing.totalExpense += task.actualCost || 0;
      } else {
        groupsMap.set(task.leadId, {
          leadId: task.leadId,
          leadName: task.lead.name,
          phone: task.lead.phone,
          address: task.lead.address,
          twoGisUrl: task.lead.twoGisUrl,
          deadline: task.lead.deadline,
          tasks: [task],
          completedCount: task.status === "DONE" ? 1 : 0,
          totalExpense: task.actualCost || 0,
        });
      }
    }

    const sortedGroups = Array.from(groupsMap.values()).sort((a, b) => {
      const aActive = a.tasks.length - a.completedCount;
      const bActive = b.tasks.length - b.completedCount;
      if (aActive > 0 && bActive === 0) return -1;
      if (aActive === 0 && bActive > 0) return 1;
      return bActive - aActive;
    });

    return { orderGroups: sortedGroups, generalTasks: general };
  }, [tasks]);

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-2">
        <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
        <p className="text-sm font-bold text-slate-600">Задачи не найдены</p>
        <p className="text-xs text-slate-400">
          Попробуйте сбросить фильтры или создайте новую задачу
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orderGroups.map((group) => {
        const total = group.tasks.length;
        const progress = total > 0 ? Math.round((group.completedCount / total) * 100) : 0;

        return (
          <section
            key={group.leadId}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 space-y-4"
          >
            {/* Шапка заказа */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/admin/leads/${group.leadId}`}
                    className="inline-flex items-center gap-1.5 text-base font-black text-slate-900 hover:text-orange-600 transition-colors"
                  >
                    <Briefcase className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>{group.leadName}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200/70 text-[11px] font-black">
                    {group.completedCount}/{total} этапов
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                  <a
                    href={`tel:${group.phone}`}
                    className="inline-flex items-center gap-1 hover:text-orange-600"
                  >
                    <Phone className="w-3 h-3" /> {group.phone}
                  </a>
                  {(group.twoGisUrl || group.address) && (
                    <a
                      href={
                        group.twoGisUrl
                          ? group.twoGisUrl
                          : `https://2gis.kz/astana/search/${encodeURIComponent(group.address || "")}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-orange-600"
                    >
                      <MapPin className="w-3 h-3" /> {group.address || "Маршрут 2GIS"}
                    </a>
                  )}
                  {group.totalExpense > 0 && (
                    <span className="font-mono font-bold text-rose-600">
                      Расход: {group.totalExpense.toLocaleString("ru-RU")} ₸
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full sm:w-44 shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                  <span>Прогресс заказа</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${progress}%` }}
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Задачи этого заказа */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 items-start">
              {group.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onOpenExpenseModal={onOpenExpenseModal}
                  onOpenDetailModal={onOpenDetailModal}
                  onRefresh={onRefresh}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* Общие дела цеха */}
      {generalTasks.length > 0 && (
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Wrench className="w-4 h-4 text-slate-500" />
            <h3 className="text-base font-black text-slate-900">
              Общие дела цеха ({generalTasks.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 items-start">
            {generalTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onOpenExpenseModal={onOpenExpenseModal}
                onOpenDetailModal={onOpenDetailModal}
                onRefresh={onRefresh}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
