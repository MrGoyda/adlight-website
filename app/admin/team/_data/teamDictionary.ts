import { UserRole } from "@prisma/client";
import { 
  Crown, 
  ShieldCheck, 
  Briefcase, 
  Wrench, 
  Truck, 
  Hammer 
} from "lucide-react";

export interface RoleMeta {
  role: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  borderClass: string;
  accentColor: string;
  avatarBg: string;
  icon: typeof Crown;
}

export const TEAM_ROLE_CONFIG: Record<UserRole, RoleMeta> = {
  SUPERADMIN: {
    role: UserRole.SUPERADMIN,
    label: "Учредитель (Superadmin)",
    shortLabel: "Учредитель",
    description: "Полный 100% доступ ко всем разделам, настройкам, финансам и дивидендам",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80 shadow-2xs",
    borderClass: "border-purple-200/70",
    accentColor: "#9333ea",
    avatarBg: "bg-purple-600",
    icon: Crown,
  },
  ADMIN: {
    role: UserRole.ADMIN,
    label: "Администратор",
    shortLabel: "Админ",
    description: "Управление производством, клиентами и персоналом (без права на дивиденды)",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80 shadow-2xs",
    borderClass: "border-blue-200/70",
    accentColor: "#2563eb",
    avatarBg: "bg-blue-600",
    icon: ShieldCheck,
  },
  MANAGER: {
    role: UserRole.MANAGER,
    label: "Менеджер проектов",
    shortLabel: "Менеджер",
    description: "Ведение сделок, расчет смет, координация замеров и коммуникация с заказчиками",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-2xs",
    borderClass: "border-emerald-200/70",
    accentColor: "#059669",
    avatarBg: "bg-emerald-600",
    icon: Briefcase,
  },
  MASTER: {
    role: UserRole.MASTER,
    label: "Мастер цеха",
    shortLabel: "Мастер цеха",
    description: "Контроль раскроя, фрезеровки, сборки букв, качества и складских остатков",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80 shadow-2xs",
    borderClass: "border-amber-200/70",
    accentColor: "#d97706",
    avatarBg: "bg-amber-600",
    icon: Wrench,
  },
  INSTALLER: {
    role: UserRole.INSTALLER,
    label: "Монтажник / Выездной",
    shortLabel: "Монтажник",
    description: "Выезды на замеры, монтаж наружной рекламы, подключение электрики и чек-листы",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200/80 shadow-2xs",
    borderClass: "border-orange-200/70",
    accentColor: "#ea580c",
    avatarBg: "bg-orange-600",
    icon: Truck,
  },
  WORKER: {
    role: UserRole.WORKER,
    label: "Специалист цеха",
    shortLabel: "Цех",
    description: "Сборка конструкций, поклейка пленок, светодиодная разводка и упаковка",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200/80 shadow-2xs",
    borderClass: "border-slate-200/70",
    accentColor: "#475569",
    avatarBg: "bg-slate-600",
    icon: Hammer,
  },
};

export const TEAM_DICTIONARY = {
  header: {
    title: "Команда и сотрудники",
    subtitle: "Управление персоналом, распределение ролей и приглашение новых специалистов",
    inviteButton: "+ Пригласить сотрудника",
  },
  stats: {
    total: "Всего специалистов",
    active: "В активном штате",
    leadership: "Руководство",
    invites: "Ожидают инвайта",
  },
  membersSection: {
    title: "Штатные сотрудники",
    searchPlaceholder: "Поиск по имени, email или телефону...",
    filterAll: "Все роли",
    emptySearch: "Сотрудники по заданному фильтру не найдены",
    noMembers: "Список сотрудников пуст",
    activeTasks: "в работе",
    leadsCount: "клиентов",
    deactivatePrompt: "Деактивировать сотрудника? Он потеряет доступ к CRM.",
    activatePrompt: "Возобновить доступ сотрудника к CRM?",
    roleUpdateConfirm: "Изменить роль сотрудника на",
  },
  invitesSection: {
    title: "Ожидающие приглашения",
    subtitle: "Ссылки действительны 7 дней с момента создания",
    noInvites: "Нет активных приглашений",
    copyLink: "Копировать ссылку",
    copied: "Скопировано",
    sendWhatsapp: "WhatsApp",
    revokeInvite: "Отозвать",
    revokePrompt: "Отозвать это приглашение? Ссылка станет недействительной.",
    expiresIn: "Истекает через",
  },
  inviteModal: {
    title: "Пригласить сотрудника",
    subtitle: "Создание защищенной ссылки для входа в систему",
    nameLabel: "ФИО сотрудника",
    namePlaceholder: "например, Алексей Иванов",
    emailLabel: "Корпоративный или личный Email",
    emailPlaceholder: "alexey@adlight.kz",
    phoneLabel: "Номер телефона (WhatsApp)",
    phonePlaceholder: "+7 777 000 0000",
    roleLabel: "Назначаемая роль",
    submitButton: "Сгенерировать приглашение",
    cancelButton: "Отмена",
    successTitle: "Приглашение создано!",
    successText: "Отправьте ссылку сотруднику для завершения регистрации:",
  },
} as const;
