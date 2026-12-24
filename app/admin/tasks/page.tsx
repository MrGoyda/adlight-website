import React, { Suspense } from "react";
import { getTasksInitialData } from "./actions";
import TasksDashboard from "./_components/TasksDashboard";
import TasksSkeleton from "./_components/TasksSkeleton";

export const metadata = {
  title: "Задачи цеха | ADLight CRM",
  description: "Закуп, дизайн, замер, производство, монтаж и ремонт",
};

async function TasksContent() {
  const res = await getTasksInitialData();

  if (!res.success || !res.data) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-rose-200 text-rose-600 font-bold text-sm">
        {res.error || "Не удалось загрузить задачи"}
      </div>
    );
  }

  return (
    <TasksDashboard
      tasks={res.data.tasks}
      leads={res.data.leads}
      projects={res.data.projects}
    />
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<TasksSkeleton />}>
      <TasksContent />
    </Suspense>
  );
}
