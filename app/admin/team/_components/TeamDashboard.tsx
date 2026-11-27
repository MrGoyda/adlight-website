"use client";

import React, { useState, useMemo, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, X } from "lucide-react";
import { UserRole } from "@prisma/client";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { 
  TeamMemberItem, 
  TeamInviteItem, 
  updateMemberRole, 
  toggleMemberActive, 
  revokeTeamInvite 
} from "../actions";
import { TEAM_DICTIONARY, TEAM_ROLE_CONFIG } from "../_data/teamDictionary";
import { TeamStatsHeader } from "./TeamStatsHeader";
import { TeamMemberCard } from "./TeamMemberCard";
import { TeamInvitesSection } from "./TeamInvitesSection";
import InviteMemberModal from "./InviteMemberModal";

interface TeamDashboardProps {
  members: TeamMemberItem[];
  invites: TeamInviteItem[];
  isSuperAdmin: boolean;
  currentUserId?: string;
}

export default function TeamDashboard({
  members = [],
  invites = [],
  isSuperAdmin = false,
  currentUserId,
}: TeamDashboardProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const dict = TEAM_DICTIONARY.membersSection;

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole | "ALL">("ALL");

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const handleRevokeInvite = useCallback((inviteId: string) => {
    startTransition(async () => {
      const res = await revokeTeamInvite(inviteId);
      if (!res.success) {
        toast.error("error" in res && res.error ? res.error : "Не удалось отозвать приглашение");
      } else {
        toast.success("Приглашение отозвано");
        handleRefresh();
      }
    });
  }, [handleRefresh]);

  const handleToggleActive = useCallback((userId: string, currentActive: boolean) => {
    startTransition(async () => {
      const res = await toggleMemberActive(userId, !currentActive);
      if (!res.success) {
        toast.error("error" in res && res.error ? res.error : "Не удалось обновить статус");
      } else {
        toast.success(currentActive ? "Сотрудник деактивирован" : "Доступ сотрудника возобновлен");
        handleRefresh();
      }
    });
  }, [handleRefresh]);

  const handleChangeRole = useCallback((userId: string, newRole: UserRole) => {
    startTransition(async () => {
      const res = await updateMemberRole(userId, newRole);
      if (!res.success) {
        toast.error("error" in res && res.error ? res.error : "Не удалось обновить роль");
      } else {
        toast.success("Роль сотрудника обновлена");
        handleRefresh();
      }
    });
  }, [handleRefresh]);

  // Вычисление сводных метрик
  const stats = useMemo(() => {
    let active = 0;
    let leadership = 0;

    for (const m of members) {
      if (m.isActive) active++;
      if (m.role === UserRole.SUPERADMIN || m.role === UserRole.ADMIN) leadership++;
    }

    return {
      total: members.length,
      active,
      leadership,
      invites: invites.length,
    };
  }, [members, invites]);

  // Фильтрация специалистов O(N)
  const filteredMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return members.filter((m) => {
      if (selectedRole !== "ALL" && m.role !== selectedRole) return false;

      if (q) {
        const matchName = m.name.toLowerCase().includes(q);
        const matchEmail = m.email.toLowerCase().includes(q);
        const matchPhone = (m.phone || "").toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchPhone) return false;
      }

      return true;
    });
  }, [members, selectedRole, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ── ШАПКА И KPI ── */}
      <TeamStatsHeader
        totalCount={stats.total}
        activeCount={stats.active}
        leadershipCount={stats.leadership}
        invitesCount={stats.invites}
        onOpenInvite={() => setIsInviteOpen(true)}
      />

      {/* ── ПОИСК И ФИЛЬТРЫ РОЛЕЙ ── */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.searchPlaceholder}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-900 pl-9 pr-8 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Фильтр по роли */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setSelectedRole("ALL");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition shrink-0 cursor-pointer ${
                selectedRole === "ALL"
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {dict.filterAll}
            </button>
            {Object.keys(TEAM_ROLE_CONFIG).map((roleKey) => {
              const r = roleKey as UserRole;
              const meta = TEAM_ROLE_CONFIG[r];
              const isSelected = selectedRole === r;

              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setSelectedRole(r);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold transition shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-orange-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {meta.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── СЕТКА КАРТОЧЕК СОТРУДНИКОВ ── */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              isSuperAdmin={isSuperAdmin}
              isSelf={member.id === currentUserId}
              onChangeRole={handleChangeRole}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-2xs">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">
            {searchQuery || selectedRole !== "ALL" ? dict.emptySearch : dict.noMembers}
          </p>
        </div>
      )}

      {/* ── СЕКЦИЯ ОЖИДАЮЩИХ ПРИГЛАШЕНИЙ ── */}
      <TeamInvitesSection
        invites={invites}
        onRevokeInvite={handleRevokeInvite}
      />

      {/* ── МОДАЛЬНОЕ ОКНО ПРИГЛАШЕНИЯ ── */}
      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSuccess={() => {
          handleRefresh();
        }}
      />
    </div>
  );
}
