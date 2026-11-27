import React, { Suspense } from "react";
import { getTeamData } from "./actions";
import TeamDashboard from "./_components/TeamDashboard";
import TeamSkeleton from "./_components/TeamSkeleton";

export const metadata = {
  title: "Команда и сотрудники | ADLight CRM",
  description: "Управление доступом, ролями и приглашение сотрудников в систему",
};

async function TeamContent() {
  const res = await getTeamData();

  if (!res.success || !res.data) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-rose-200 text-rose-600 font-bold text-sm">
        {res.error || "Не удалось загрузить состав команды"}
      </div>
    );
  }

  return (
    <TeamDashboard
      members={res.data.members}
      invites={res.data.invites}
      isSuperAdmin={res.data.isSuperAdmin}
      currentUserId={res.data.currentUser?.id}
    />
  );
}

export default function TeamPage() {
  return (
    <Suspense fallback={<TeamSkeleton />}>
      <TeamContent />
    </Suspense>
  );
}
