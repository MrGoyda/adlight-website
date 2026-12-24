import {
  Ruler,
  ShoppingCart,
  Cpu,
  Wrench,
  Truck,
  CheckCircle2,
  Layers,
  Palette,
  Hammer,
  LucideIcon,
} from "lucide-react";
import { TaskStage, TaskPriority } from "../_types/taskTypes";

export interface StageMeta {
  id: TaskStage;
  label: string;
  icon: LucideIcon;
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const WORKSHOP_STAGES: { id: TaskStage; label: string }[] = [
  { id: "SUPPLY", label: "Закуп" },
  { id: "DESIGN", label: "Дизайн" },
  { id: "MEASUREMENT", label: "Замер" },
  { id: "PRODUCTION", label: "Производство" },
  { id: "INSTALLATION", label: "Монтаж" },
  { id: "REPAIR", label: "Ремонт" },
];

export const STAGE_CONFIG: Record<TaskStage, StageMeta> = {
  SUPPLY: {
    id: "SUPPLY",
    label: "Закуп",
    icon: ShoppingCart,
    bg: "bg-amber-50/70",
    text: "text-amber-900",
    border: "border-amber-200/80",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
    badgeBorder: "border-amber-200",
  },
  DESIGN: {
    id: "DESIGN",
    label: "Дизайн",
    icon: Palette,
    bg: "bg-pink-50/70",
    text: "text-pink-900",
    border: "border-pink-200/80",
    badgeBg: "bg-pink-50",
    badgeText: "text-pink-700",
    badgeBorder: "border-pink-200",
  },
  MEASUREMENT: {
    id: "MEASUREMENT",
    label: "Замер",
    icon: Ruler,
    bg: "bg-blue-50/70",
    text: "text-blue-900",
    border: "border-blue-200/80",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
    badgeBorder: "border-blue-200",
  },
  PRODUCTION: {
    id: "PRODUCTION",
    label: "Производство",
    icon: Cpu,
    bg: "bg-purple-50/70",
    text: "text-purple-900",
    border: "border-purple-200/80",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-700",
    badgeBorder: "border-purple-200",
  },
  ASSEMBLY: {
    id: "ASSEMBLY",
    label: "Производство",
    icon: Wrench,
    bg: "bg-purple-50/70",
    text: "text-purple-900",
    border: "border-purple-200/80",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-700",
    badgeBorder: "border-purple-200",
  },
  INSTALLATION: {
    id: "INSTALLATION",
    label: "Монтаж",
    icon: Truck,
    bg: "bg-orange-50/70",
    text: "text-orange-900",
    border: "border-orange-200/80",
    badgeBg: "bg-orange-50",
    badgeText: "text-orange-700",
    badgeBorder: "border-orange-200",
  },
  REPAIR: {
    id: "REPAIR",
    label: "Ремонт",
    icon: Hammer,
    bg: "bg-teal-50/70",
    text: "text-teal-900",
    border: "border-teal-200/80",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
    badgeBorder: "border-teal-200",
  },
  HANDOVER: {
    id: "HANDOVER",
    label: "Сдача",
    icon: CheckCircle2,
    bg: "bg-emerald-50/70",
    text: "text-emerald-900",
    border: "border-emerald-200/80",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
    badgeBorder: "border-emerald-200",
  },
  GENERAL: {
    id: "GENERAL",
    label: "Общее",
    icon: Layers,
    bg: "bg-slate-50",
    text: "text-slate-900",
    border: "border-slate-200/80",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    badgeBorder: "border-slate-200",
  },
};

export const PRIORITY_CONFIG: Record<TaskPriority, { text: string; dot: string; label: string }> = {
  URGENT: { text: "text-rose-700 bg-rose-50 border-rose-200", dot: "bg-rose-500", label: "Горит" },
  HIGH: { text: "text-orange-700 bg-orange-50 border-orange-200", dot: "bg-orange-500", label: "Высокий" },
  NORMAL: { text: "text-slate-700 bg-slate-50 border-slate-200", dot: "bg-slate-400", label: "Обычный" },
  LOW: { text: "text-slate-500 bg-slate-50 border-slate-200", dot: "bg-slate-300", label: "Низкий" },
};
