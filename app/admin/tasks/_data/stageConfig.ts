import React from "react";
import { 
  Ruler, 
  ShoppingCart, 
  Cpu, 
  Wrench, 
  Truck, 
  CheckCircle2, 
  Layers,
  LucideIcon
} from "lucide-react";
import { TaskStage, TaskPriority } from "../_types/taskTypes";

export interface StageMeta {
  id: TaskStage;
  icon: LucideIcon;
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const STAGE_CONFIG: Record<TaskStage, StageMeta> = {
  MEASUREMENT: {
    id: "MEASUREMENT",
    icon: Ruler,
    bg: "bg-blue-50/70",
    text: "text-blue-900",
    border: "border-blue-200/80",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
    badgeBorder: "border-blue-200",
  },
  SUPPLY: {
    id: "SUPPLY",
    icon: ShoppingCart,
    bg: "bg-amber-50/70",
    text: "text-amber-900",
    border: "border-amber-200/80",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
    badgeBorder: "border-amber-200",
  },
  PRODUCTION: {
    id: "PRODUCTION",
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
    icon: Wrench,
    bg: "bg-indigo-50/70",
    text: "text-indigo-900",
    border: "border-indigo-200/80",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    badgeBorder: "border-indigo-200",
  },
  INSTALLATION: {
    id: "INSTALLATION",
    icon: Truck,
    bg: "bg-orange-50/70",
    text: "text-orange-900",
    border: "border-orange-200/80",
    badgeBg: "bg-orange-50",
    badgeText: "text-orange-700",
    badgeBorder: "border-orange-200",
  },
  HANDOVER: {
    id: "HANDOVER",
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
