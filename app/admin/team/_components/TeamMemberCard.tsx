"use client";

import React, { memo } from "react";
import { 
  Phone, 
  Mail, 
  Layers, 
  Briefcase, 
  ShieldCheck, 
  CheckCircle2, 
  ChevronDown 
} from "lucide-react";
import { UserRole } from "@prisma/client";
import { triggerHaptic } from "@/lib/haptics";
import { TEAM_ROLE_CONFIG, TEAM_DICTIONARY } from "../_data/teamDictionary";
import { TeamMemberItem } from "../actions";

interface TeamMemberCardProps {
  member: TeamMemberItem;
  isSuperAdmin: boolean;
  isSelf: boolean;
  onChangeRole: (userId: string, newRole: UserRole) => void;
  onToggleActive: (userId: string, currentActive: boolean) => void;
}

const ALL_ROLES: UserRole[] = [
  UserRole.SUPERADMIN,
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.MASTER,
  UserRole.INSTALLER,
  UserRole.WORKER,
];

export const TeamMemberCard = memo<TeamMemberCardProps>(({
  member,
  isSuperAdmin,
  isSelf,
  onChangeRole,
  onToggleActive,
}) => {
  const roleMeta = TEAM_ROLE_CONFIG[member.role] || TEAM_ROLE_CONFIG.MANAGER;
  const RoleIcon = roleMeta.icon;
  const dict = TEAM_DICTIONARY.membersSection;

  const initials = member.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "AD";

  const handleRoleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextRole = e.target.value as UserRole;
    if (nextRole === member.role) return;

    const label = TEAM_ROLE_CONFIG[nextRole]?.label || nextRole;
    if (window.confirm(`${dict.roleUpdateConfirm} "${label}"?`)) {
      triggerHaptic("medium");
      onChangeRole(member.id, nextRole);
    }
  };

  const handleToggle = () => {
    const prompt = member.isActive ? dict.deactivatePrompt : dict.activatePrompt;
    if (window.confirm(prompt)) {
      triggerHaptic("medium");
      onToggleActive(member.id, member.isActive);
    }
  };

  return (
    <div
      className={`group relative bg-white rounded-3xl p-5 border transition-all duration-200 flex flex-col justify-between ${
        member.isActive
          ? "border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300"
          : "border-slate-200/50 bg-slate-50/50 opacity-60"
      }`}
    >
      <div>
        {/* ── ВЕРХ: АВАТАР И РОЛЬ ── */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-xs shrink-0 shadow-2xs ${
                member.color ? "" : roleMeta.avatarBg
              }`}
              style={member.color ? { backgroundColor: member.color } : undefined}
            >
              {initials}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                  {member.name}
                </h3>
                {isSelf && (
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                    Вы
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-slate-400 truncate">
                {member.email}
              </p>
            </div>
          </div>

          {/* Бейдж роли */}
          <div
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-extrabold shrink-0 ${roleMeta.badgeClass}`}
            title={roleMeta.description}
          >
            <RoleIcon className="w-3 h-3 stroke-[2.5]" />
            <span>{roleMeta.shortLabel}</span>
          </div>
        </div>

        {/* ── КОНТАКТЫ ── */}
        <div className="space-y-1.5 mb-4 text-xs font-semibold text-slate-600">
          {member.phone ? (
            <a
              href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
              onClick={() => triggerHaptic("light")}
              className="flex items-center gap-2 hover:text-orange-600 transition truncate"
            >
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-mono text-[11px]">{member.phone}</span>
            </a>
          ) : (
            <div className="flex items-center gap-2 text-slate-400 text-[11px]">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>Телефон не указан</span>
            </div>
          )}

          <a
            href={`mailto:${member.email}`}
            onClick={() => triggerHaptic("light")}
            className="flex items-center gap-2 hover:text-orange-600 transition truncate"
          >
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-[11px] truncate">{member.email}</span>
          </a>
        </div>

        {/* ── СЧЕТЧИКИ АКТИВНОСТИ ── */}
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 mb-4">
          <div className="bg-slate-50 rounded-2xl p-2.5 text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 block flex items-center justify-center gap-1">
              <Layers className="w-3 h-3 text-slate-400" />
              Задачи
            </span>
            <span className="text-sm font-black text-slate-800 font-mono mt-0.5 block">
              {member.assignedTasksCount} {dict.activeTasks}
            </span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-2.5 text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 block flex items-center justify-center gap-1">
              <Briefcase className="w-3 h-3 text-slate-400" />
              Клиенты
            </span>
            <span className="text-sm font-black text-slate-800 font-mono mt-0.5 block">
              {member.managedLeadsCount} {dict.leadsCount}
            </span>
          </div>
        </div>
      </div>

      {/* ── ДЕЙСТВИЯ (ТОЛЬКО ДЛЯ SUPERADMIN) ── */}
      {isSuperAdmin && !isSelf && (
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
          {/* Селектор роли */}
          <div className="relative flex-1">
            <select
              value={member.role}
              onChange={handleRoleSelect}
              className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-700 pr-7 cursor-pointer transition focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {TEAM_ROLE_CONFIG[r]?.label || r}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Переключатель активности */}
          <button
            type="button"
            onClick={handleToggle}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer touch-manipulation ${
              member.isActive
                ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200"
                : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
            }`}
          >
            {member.isActive ? "Отключить" : "Включить"}
          </button>
        </div>
      )}
    </div>
  );
});

TeamMemberCard.displayName = "TeamMemberCard";
