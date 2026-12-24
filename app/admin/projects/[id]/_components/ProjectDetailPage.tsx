"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCategory, ProjectStatus, TaskStage, TaskStatus } from "@prisma/client";
import {
  Camera,
  FolderKanban,
  Building2,
  User,
  FileCheck,
  Paperclip,
  Phone,
  FileText,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  MapPin,
  Calendar,
  Save,
  Upload,
  ListTodo,
  Sparkles,
  Link2,
  Wallet,
  MessageCircle,
  Wrench,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { getWhatsAppUrl, getCleanPhone } from "@/lib/phoneUtils";
import { createClient } from "@/lib/supabase/client";
import MediaViewerModal from "@/app/admin/leads/[id]/_components/MediaViewerModal";
import CrmBreadcrumbs from "@/components/ui/CrmBreadcrumbs";
import {
  addProjectComment,
  addProjectSubtask,
  createProjectTask,
  deleteProjectFile,
  deleteProjectTask,
  recordProjectTransaction,
  saveProjectFileRecord,
  toggleProjectSubtask,
  toggleProjectTaskStatus,
  updateProjectData,
} from "@/app/admin/projects/actions";

interface SubtaskItem {
  id: string;
  title: string;
  isCompleted: boolean;
  order: number;
}

interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: string;
  stage: TaskStage;
  dueDate: string | null;
  subtasks: SubtaskItem[];
}

interface ActivityItem {
  id: string;
  createdAt: string;
  text: string;
  author: string | null;
  type: string;
}

interface FileItem {
  id: string;
  createdAt?: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  category: FileCategory;
  projectId?: string | null;
  leadId?: string | null;
}

interface TransactionItem {
  id: string;
  transactionDate: string;
  amount: number;
  type: string;
  description: string | null;
  category?: { name: string } | null;
  account?: { name: string } | null;
}

interface TechSpecItem {
  title?: string;
  signType?: string;
  widthMm?: number | string;
  heightMm?: number | string;
  depthMm?: number | string;
  faceMaterial?: string;
  bodyMaterial?: string;
  backMaterial?: string;
  lightAndFrame?: string;
  productionNotes?: string;
  supplyNotes?: string;
}

interface ProjectDetailProps {
  project: {
    id: string;
    createdAt: string;
    title: string;
    status: ProjectStatus;
    budget: number;
    notes: string | null;
    address: string | null;
    twoGisUrl: string | null;
    deadline: string | null;
    company: {
      id: string;
      name: string;
      contacts: {
        id: string;
        name: string;
        phone: string;
        position: string | null;
        isDecisionMaker: boolean;
      }[];
    } | null;
    client: {
      id: string;
      name: string;
      phone: string;
    } | null;
    leads: {
      id: string;
      createdAt: string;
      name: string;
      phone: string;
      status: string;
      offeredPrice: number | null;
      prepayment: number;
      isPrepaymentPaid: boolean;
      isBalancePaid: boolean;
      revenue: number;
      expenses: number;
      calcDetails: string | null;
      comment: string | null;
      address: string | null;
      files: FileItem[];
      activities: ActivityItem[];
      tasks: TaskItem[];
      transactions?: TransactionItem[];
      estimate?: {
        id: string;
        items: {
          id: string;
          name: string;
          quantity: number;
          costPrice: number;
          sellPrice: number;
        }[];
      } | null;
    }[];
    files: FileItem[];
    tasks: TaskItem[];
    activities: ActivityItem[];
  };
  canSeeFinance?: boolean;
  financeAccounts?: { id: string; name: string }[];
}

const PROJECT_STATUS_MAP: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  PLANNING: { label: "Планируется", color: "text-slate-600 border-slate-200", bg: "bg-slate-50" },
  IN_PROGRESS: { label: "В работе", color: "text-amber-700 border-amber-200", bg: "bg-amber-50" },
  COMPLETED: { label: "Завершен", color: "text-emerald-700 border-emerald-200", bg: "bg-emerald-50" },
  ON_HOLD: { label: "На паузе", color: "text-rose-700 border-rose-200", bg: "bg-rose-50" },
};

const FILE_CATEGORY_LABELS: Record<FileCategory, string> = {
  MEASUREMENT: "Замеры",
  SKETCH: "Эскизы",
  CONTRACT: "Договоры",
  INVOICE: "Счета / Акты",
  OTHER: "Прочее",
};

const STAGE_LABELS: Record<TaskStage, string> = {
  SUPPLY: "Закуп",
  DESIGN: "Дизайн",
  MEASUREMENT: "Замер",
  PRODUCTION: "Производство",
  ASSEMBLY: "Производство",
  INSTALLATION: "Монтаж",
  REPAIR: "Ремонт",
  HANDOVER: "Сдача",
  GENERAL: "Общее",
};

type TabKey = "overview" | "files" | "finance" | "leads" | "comments";

export default function ProjectDetailPage({
  project,
  canSeeFinance = true,
  financeAccounts = [],
}: ProjectDetailProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [viewerFileId, setViewerFileId] = useState<string | null>(null);

  // Realtime-обновление при параллельной работе команды (задачи, комментарии, файлы)
  const lastRefreshRef = useRef<number>(0);
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const safeRefresh = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current > 1200) {
        lastRefreshRef.current = now;
        router.refresh();
      }
    };

    const channel = supabase
      .channel(`project-live-${project.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "CrmTask" }, safeRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "LeadActivity" }, safeRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "LeadFile" }, safeRefresh)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [project.id, router]);

  // Паспорт проекта
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [title, setTitle] = useState(project.title);
  const [address, setAddress] = useState(project.address || "");
  const [twoGisUrl, setTwoGisUrl] = useState(project.twoGisUrl || "");
  const [deadline, setDeadline] = useState(
    project.deadline ? project.deadline.slice(0, 10) : ""
  );
  const [budget, setBudget] = useState(String(project.budget || 0));
  const [notes, setNotes] = useState(project.notes || "");
  const [isSavingInfo, setIsSavingInfo] = useState(false);

  // Задачи
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskStage, setNewTaskStage] = useState<TaskStage>(TaskStage.PRODUCTION);
  const [newTaskSubtasks, setNewTaskSubtasks] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});

  // Файлы
  const [fileFilter, setFileFilter] = useState<"ALL" | FileCategory>("ALL");
  const [uploadCategory, setUploadCategory] = useState<FileCategory>(FileCategory.SKETCH);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const quickPhotoInputRef = useRef<HTMLInputElement | null>(null);

  // Быстрая транзакция (приход/расход)
  const [txType, setTxType] = useState<"INCOME" | "EXPENSE_COMPANY">("EXPENSE_COMPANY");
  const [txAmount, setTxAmount] = useState("");
  const [txDescription, setTxDescription] = useState("");
  const [txAccountId, setTxAccountId] = useState(financeAccounts[0]?.id || "");
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);

  // Комментарии
  const [commentText, setCommentText] = useState("");
  const [commentType, setCommentType] = useState<"NOTE" | "CALL" | "MEETING">("NOTE");
  const [isSendingComment, setIsSendingComment] = useState(false);

  // Основной телефон для быстрых действий на мобилке и десктопе
  const primaryPhone =
    project.client?.phone ||
    project.leads[0]?.phone ||
    project.company?.contacts[0]?.phone ||
    "";

  // Объединённые файлы проекта и его лидов
  const allProjectFiles = useMemo(() => {
    const map = new Map<string, FileItem & { origin: string; isDirect: boolean }>();
    for (const f of project.files) {
      map.set(f.id, { ...f, origin: "Проект", isDirect: true });
    }
    for (const l of project.leads) {
      for (const f of l.files) {
        if (!map.has(f.id)) {
          map.set(f.id, { ...f, origin: `Этап: ${l.name}`, isDirect: false });
        }
      }
    }
    return Array.from(map.values());
  }, [project.files, project.leads]);

  const filteredFiles = useMemo(() => {
    if (fileFilter === "ALL") return allProjectFiles;
    return allProjectFiles.filter((f) => f.category === fileFilter);
  }, [allProjectFiles, fileFilter]);

  // Объединённые задачи проекта и его лидов
  const allTasks = useMemo(() => {
    const map = new Map<string, TaskItem & { origin?: string }>();
    for (const t of project.tasks) {
      map.set(t.id, t);
    }
    for (const l of project.leads) {
      for (const t of l.tasks || []) {
        if (!map.has(t.id)) {
          map.set(t.id, { ...t, origin: l.name });
        }
      }
    }
    return Array.from(map.values());
  }, [project.tasks, project.leads]);

  // Объединённая лента комментариев/истории
  const allActivities = useMemo(() => {
    const map = new Map<string, ActivityItem & { origin?: string }>();
    for (const a of project.activities) {
      map.set(a.id, a);
    }
    for (const l of project.leads) {
      for (const a of l.activities || []) {
        if (!map.has(a.id)) {
          map.set(a.id, { ...a, origin: l.name });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [project.activities, project.leads]);

  // Конструкции и ТЗ из связанных лидов
  const techSpecs = useMemo(() => {
    const list: { leadName: string; leadId: string; rawText?: string; items: TechSpecItem[] }[] = [];
    for (const l of project.leads) {
      if (!l.calcDetails) continue;
      const trimmed = l.calcDetails.trim();
      if (trimmed.startsWith("{")) {
        try {
          const parsed = JSON.parse(trimmed) as {
            rawCalcDetails?: string;
            techSpec?: { items?: TechSpecItem[] };
          };
          const items = Array.isArray(parsed?.techSpec?.items) ? parsed.techSpec.items : [];
          if (items.length > 0 || parsed.rawCalcDetails) {
            list.push({
              leadName: l.name,
              leadId: l.id,
              rawText: parsed.rawCalcDetails,
              items,
            });
          }
        } catch {
          list.push({ leadName: l.name, leadId: l.id, rawText: trimmed, items: [] });
        }
      } else {
        list.push({ leadName: l.name, leadId: l.id, rawText: trimmed, items: [] });
      }
    }
    return list;
  }, [project.leads]);

  // Финансы объекта
  const allTransactions = useMemo(() => {
    const list: (TransactionItem & { leadName: string })[] = [];
    for (const l of project.leads) {
      for (const tx of l.transactions || []) {
        list.push({ ...tx, leadName: l.name });
      }
    }
    return list.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
  }, [project.leads]);

  const totalContract = project.leads.reduce(
    (acc, l) => acc + (l.revenue > 0 ? l.revenue : l.offeredPrice || 0),
    0
  ) || project.budget;
  const totalPrepaid = project.leads.reduce(
    (acc, l) => acc + (l.isBalancePaid ? (l.revenue || l.offeredPrice || 0) : l.isPrepaymentPaid ? l.prepayment : 0),
    0
  );
  const totalIncomeTx = allTransactions
    .filter((t) => t.type === "INCOME")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalPaid = Math.max(totalPrepaid, totalIncomeTx);
  const remainingBalance = Math.max(0, totalContract - totalPaid);
  const totalExpensesTx = allTransactions
    .filter((t) => t.type !== "INCOME")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = Math.max(
    project.leads.reduce((acc, l) => acc + l.expenses, 0),
    totalExpensesTx
  );
  const totalProfit = (totalPaid > 0 ? totalPaid : totalContract) - totalExpenses;
  const openTasksCount = allTasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED").length;

  const isDirtyInfo =
    title !== project.title ||
    address !== (project.address || "") ||
    twoGisUrl !== (project.twoGisUrl || "") ||
    deadline !== (project.deadline ? project.deadline.slice(0, 10) : "") ||
    budget !== String(project.budget || 0) ||
    notes !== (project.notes || "");

  const handleCopyLink = async () => {
    triggerHaptic("light");
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/admin/projects/${project.id}`
        : `https://crm.adlight.kz/projects/${project.id}`;
    try {
      await navigator.clipboard.writeText(url);
      triggerHaptic("success");
      toast.success("Ссылка на проект скопирована");
    } catch {
      toast.error("Не удалось скопировать ссылку");
    }
  };

  const handleStatusChange = async (nextStatus: ProjectStatus) => {
    triggerHaptic("light");
    setStatus(nextStatus);
    const res = await updateProjectData(project.id, JSON.stringify({ status: nextStatus }));
    if ("error" in res && res.error) {
      toast.error(res.error);
      setStatus(project.status);
      return;
    }
    triggerHaptic("success");
    toast.success("Статус проекта обновлён");
    router.refresh();
  };

  const handleSaveInfo = async () => {
    setIsSavingInfo(true);
    triggerHaptic("light");
    const res = await updateProjectData(
      project.id,
      JSON.stringify({
        title,
        address: address || null,
        twoGisUrl: twoGisUrl || null,
        deadline: deadline || null,
        budget: Number(budget) || 0,
        notes: notes || null,
      })
    );
    setIsSavingInfo(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    triggerHaptic("success");
    toast.success("Паспорт проекта сохранён");
    router.refresh();
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setIsCreatingTask(true);
    triggerHaptic("light");

    const subtasks = newTaskSubtasks
      .split(/[;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await createProjectTask(project.id, {
      title: newTaskTitle,
      stage: newTaskStage,
      subtasks,
    });
    setIsCreatingTask(false);

    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    triggerHaptic("success");
    setNewTaskTitle("");
    setNewTaskSubtasks("");
    toast.success("Задача добавлена");
    router.refresh();
  };

  const handleToggleTask = async (task: TaskItem) => {
    triggerHaptic("light");
    const nextStatus = task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
    const res = await toggleProjectTaskStatus(task.id, project.id, nextStatus);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    triggerHaptic("success");
    router.refresh();
  };

  const handleToggleSubtask = async (subtask: SubtaskItem) => {
    triggerHaptic("light");
    const res = await toggleProjectSubtask(subtask.id, project.id, !subtask.isCompleted);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  };

  const handleAddSubtask = async (taskId: string) => {
    const val = (subtaskDrafts[taskId] || "").trim();
    if (!val) return;
    triggerHaptic("light");
    const res = await addProjectSubtask(taskId, project.id, val);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    setSubtaskDrafts((prev) => ({ ...prev, [taskId]: "" }));
    router.refresh();
  };

  const handleDeleteTask = async (taskId: string) => {
    triggerHaptic("light");
    const res = await deleteProjectTask(taskId, project.id);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Задача удалена");
    router.refresh();
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    triggerHaptic("light");

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "leads");
        formData.append("watermark", "false");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploaded = await uploadRes.json();
        if (!uploadRes.ok) {
          toast.error(uploaded.error || `Ошибка загрузки ${file.name}`);
          continue;
        }

        const saveRes = await saveProjectFileRecord(project.id, {
          name: file.name,
          url: uploaded.url,
          fileKey: uploaded.fileKey,
          size: uploaded.size || file.size,
          mimeType: uploaded.mimeType || file.type || "application/octet-stream",
          category: uploadCategory,
        });
        if ("error" in saveRes && saveRes.error) {
          toast.error(saveRes.error);
        }
      }
      triggerHaptic("success");
      toast.success("Файлы загружены в проект");
      router.refresh();
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (quickPhotoInputRef.current) quickPhotoInputRef.current.value = "";
    }
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(txAmount);
    if (!num || num <= 0 || !txDescription.trim() || isSubmittingTx) return;
    setIsSubmittingTx(true);
    triggerHaptic("light");

    const res = await recordProjectTransaction(project.id, {
      type: txType,
      amount: num,
      description: txDescription,
      accountId: txAccountId || undefined,
    });
    setIsSubmittingTx(false);

    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }

    triggerHaptic("success");
    setTxAmount("");
    setTxDescription("");
    toast.success(txType === "INCOME" ? "Поступление проведено" : "Расход записан");
    router.refresh();
  };

  const handleDeleteFile = async (fileId: string) => {
    triggerHaptic("light");
    const res = await deleteProjectFile(fileId, project.id);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Файл удалён");
    router.refresh();
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsSendingComment(true);
    triggerHaptic("light");
    const res = await addProjectComment(project.id, commentText, commentType);
    setIsSendingComment(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    triggerHaptic("success");
    setCommentText("");
    toast.success("Комментарий добавлен");
    router.refresh();
  };

  const statusMeta = PROJECT_STATUS_MAP[status];

  const renderFeedPanel = () => (
    <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-orange-500" />
          Лента и Комментарии ({allActivities.length})
        </h2>
        <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-orange-500" /> Бот синхр.
        </span>
      </div>

      <form onSubmit={handleSendComment} className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70 space-y-2.5">
        <div className="flex items-center gap-1">
          {[
            { id: "NOTE" as const, label: "Заметка" },
            { id: "CALL" as const, label: "Звонок" },
            { id: "MEETING" as const, label: "Замер" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCommentType(t.id)}
              className={cn(
                "px-2.5 py-1 rounded-xl text-[10px] font-bold transition cursor-pointer",
                commentType === t.id
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Быстрый комментарий по проекту..."
          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-orange-500 resize-none"
        />
        <button
          type="submit"
          disabled={isSendingComment || !commentText.trim()}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-extrabold text-xs py-2 rounded-xl transition cursor-pointer"
        >
          {isSendingComment ? "Отправка..." : "Добавить комментарий"}
        </button>
      </form>

      {allActivities.length === 0 ? (
        <div className="text-center py-8 text-xs text-slate-400">
          Комментариев и событий пока нет.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {allActivities.map((act) => (
            <div
              key={act.id}
              className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70 space-y-1"
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold gap-2">
                <span className="text-slate-800 font-bold truncate">{act.author || "Система"}</span>
                <span className="shrink-0">{new Date(act.createdAt).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
              <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {act.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5 select-none pb-24 lg:pb-12">
      <CrmBreadcrumbs
        items={[
          { label: "Проекты", href: "/admin/projects" },
          { label: project.title },
        ]}
      />

      {/* ── ШАПКА ПРОЕКТА + БЫСТРЫЕ ДЕЙСТВИЯ ── */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {project.company ? (
                <button
                  onClick={() => {
                    triggerHaptic("light");
                    router.push("/admin/companies");
                  }}
                  className="text-xs font-extrabold text-orange-600 bg-orange-50/80 hover:bg-orange-100 px-3 py-1 rounded-full border border-orange-200/60 transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  {project.company.name}
                </button>
              ) : project.client ? (
                <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  {project.client.name} · {project.client.phone}
                </span>
              ) : null}

              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                className={cn(
                  "text-xs font-extrabold px-3 py-1 rounded-full border outline-none cursor-pointer transition",
                  statusMeta.color,
                  statusMeta.bg
                )}
              >
                {Object.entries(PROJECT_STATUS_MAP).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>

              {project.deadline && (
                <span className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-orange-500" />
                  Срок: {new Date(project.deadline).toLocaleDateString("ru-RU")}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <FolderKanban className="w-6 h-6 text-orange-500 shrink-0" />
              <span className="truncate">{project.title}</span>
            </h1>

            {project.address && (
              <div className="text-xs text-slate-500 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{project.address}</span>
              </div>
            )}
          </div>

          {/* Быстрые действия (Mobile + Desktop) + Фин сводка */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              {primaryPhone && (
                <>
                  <a
                    href={`tel:${getCleanPhone(primaryPhone)}`}
                    onClick={() => triggerHaptic("light")}
                    className="px-3 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    Позвонить
                  </a>
                  <a
                    href={getWhatsAppUrl(primaryPhone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic("light")}
                    className="px-3 py-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70 text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </>
              )}
              {project.twoGisUrl && (
                <a
                  href={project.twoGisUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic("light")}
                  className="px-3 py-2 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200/70 text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  2GIS
                </a>
              )}
              <button
                type="button"
                disabled={isUploading}
                onClick={() => quickPhotoInputRef.current?.click()}
                className="px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-orange-400" />
                {isUploading ? "Загрузка..." : "Фото"}
              </button>
              <input
                ref={quickPhotoInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadFiles}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-slate-500" />
                Ссылка
              </button>
            </div>

            {canSeeFinance && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-2xl">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Договор</span>
                  <span className="text-xs font-black text-slate-900">
                    {totalContract.toLocaleString("ru")} ₸
                  </span>
                </div>
                <div className="bg-emerald-50/70 border border-emerald-200/60 px-3.5 py-2 rounded-2xl">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase block">Оплачено</span>
                  <span className="text-xs font-black text-emerald-700">
                    {totalPaid.toLocaleString("ru")} ₸
                  </span>
                </div>
                {remainingBalance > 0 && (
                  <div className="bg-orange-50/60 border border-orange-200/60 px-3.5 py-2 rounded-2xl">
                    <span className="text-[10px] font-bold text-orange-600 uppercase block">Остаток</span>
                    <span className="text-xs font-black text-orange-700">
                      {remainingBalance.toLocaleString("ru")} ₸
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── ВКЛАДКИ ── */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 no-scrollbar">
          {[
            { id: "overview" as const, label: "Обзор и Задачи", count: openTasksCount, icon: ListTodo },
            { id: "files" as const, label: "Файлы", count: allProjectFiles.length, icon: Paperclip },
            ...(canSeeFinance
              ? [{ id: "finance" as const, label: "Деньги", count: allTransactions.length, icon: Wallet }]
              : []),
            { id: "leads" as const, label: "Сделки", count: project.leads.length, icon: FileCheck },
            { id: "comments" as const, label: "Лента", count: allActivities.length, icon: MessageSquare, mobileOnly: true },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  triggerHaptic("light");
                  setActiveTab(tab.id);
                }}
                className={cn(
                  "px-4 py-2 rounded-2xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap inline-flex items-center gap-2 shrink-0",
                  tab.mobileOnly && "lg:hidden",
                  active
                    ? "bg-orange-500 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-black",
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600 border border-slate-200/60"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── ОСНОВНОЙ КОНТЕНТ (65%) + ПОСТОЯННАЯ ПРАВАЯ ЛЕНТА НА ДЕСКТОПЕ (35%) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* ── ВКЛАДКА 1: ОБЗОР И ЗАДАЧИ ── */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Тудулист и задачи проекта */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <ListTodo className="w-4 h-4 text-orange-500" />
                  Задачи проекта ({allTasks.length})
                </h2>

                <form onSubmit={handleCreateTask} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Новая задача (например: Заказать акрил 3мм)"
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-orange-500"
                    />
                    <select
                      value={newTaskStage}
                      onChange={(e) => setNewTaskStage(e.target.value as TaskStage)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-orange-500 cursor-pointer"
                    >
                      {Object.entries(STAGE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={isCreatingTask || !newTaskTitle.trim()}
                      className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Добавить
                    </button>
                  </div>
                  <input
                    value={newTaskSubtasks}
                    onChange={(e) => setNewTaskSubtasks(e.target.value)}
                    placeholder="Подпункты чек-листа через «;» (необязательно)"
                    className="w-full bg-white border border-slate-200/80 rounded-xl px-3.5 py-1.5 text-[11px] font-medium text-slate-600 outline-none focus:border-orange-500"
                  />
                </form>

                {allTasks.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">
                    Задач пока нет.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {allTasks.map((task) => {
                      const isDone = task.status === TaskStatus.DONE;
                      const doneSubs = task.subtasks.filter((s) => s.isCompleted).length;
                      return (
                        <div
                          key={task.id}
                          className={cn(
                            "p-4 rounded-2xl border transition space-y-2",
                            isDone ? "bg-slate-50/70 border-slate-200/60 opacity-75" : "bg-slate-50 border-slate-200/80"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              onClick={() => handleToggleTask(task)}
                              className="flex items-start gap-2.5 text-left cursor-pointer group flex-1 min-w-0"
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-400 group-hover:text-orange-500 mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <span
                                  className={cn(
                                    "text-xs font-extrabold block",
                                    isDone ? "line-through text-slate-400" : "text-slate-900"
                                  )}
                                >
                                  {task.title}
                                </span>
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-slate-500 font-semibold">
                                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200/80">
                                    {STAGE_LABELS[task.stage] || task.stage}
                                  </span>
                                  {task.subtasks.length > 0 && (
                                    <span>Чек-лист: {doneSubs}/{task.subtasks.length}</span>
                                  )}
                                </div>
                              </div>
                            </button>

                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                              title="Удалить задачу"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="pl-6.5 space-y-1.5">
                            {task.subtasks.map((sub) => (
                              <button
                                key={sub.id}
                                onClick={() => handleToggleSubtask(sub)}
                                className="flex items-center gap-2 text-left text-xs cursor-pointer w-full group"
                              >
                                {sub.isCompleted ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-slate-300 group-hover:text-orange-500 shrink-0" />
                                )}
                                <span
                                  className={cn(
                                    "font-medium",
                                    sub.isCompleted ? "line-through text-slate-400" : "text-slate-700"
                                  )}
                                >
                                  {sub.title}
                                </span>
                              </button>
                            ))}

                            <input
                              value={subtaskDrafts[task.id] || ""}
                              onChange={(e) =>
                                setSubtaskDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddSubtask(task.id);
                                }
                              }}
                              placeholder="+ Добавить пункт чек-листа..."
                              className="w-full bg-white/80 border border-slate-200/70 rounded-lg px-2.5 py-1 text-[11px] text-slate-700 outline-none focus:border-orange-500"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ТЗ и Конструкции (из связанных лидов) */}
              {techSpecs.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Wrench className="w-4 h-4 text-orange-500" />
                    ТЗ и Конструкции объекта
                  </h2>

                  <div className="space-y-4">
                    {techSpecs.map((spec) => (
                      <div key={spec.leadId} className="space-y-2.5">
                        {spec.items.length > 0 ? (
                          spec.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-black text-slate-900">
                                  {item.title || item.signType || `Конструкция #${idx + 1}`}
                                </span>
                                {(item.widthMm || item.heightMm) && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 font-bold text-slate-700">
                                    {item.widthMm || "?"} × {item.heightMm || "?"}
                                    {item.depthMm ? ` × ${item.depthMm}` : ""} мм
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                                {item.faceMaterial && <div><b>Лицо:</b> {item.faceMaterial}</div>}
                                {item.bodyMaterial && <div><b>Борт:</b> {item.bodyMaterial}</div>}
                                {item.backMaterial && <div><b>Задник:</b> {item.backMaterial}</div>}
                                {item.lightAndFrame && <div><b>Свет/каркас:</b> {item.lightAndFrame}</div>}
                              </div>
                              {item.productionNotes && (
                                <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/60">
                                  <b>Цеху:</b> {item.productionNotes}
                                </div>
                              )}
                              {item.supplyNotes && (
                                <div className="text-[11px] text-amber-900 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/60">
                                  <b>Закуп:</b> {item.supplyNotes}
                                </div>
                              )}
                            </div>
                          ))
                        ) : spec.rawText ? (
                          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 text-xs text-slate-700 whitespace-pre-wrap">
                            {spec.rawText}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Паспорт проекта */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
                    Паспорт проекта
                  </h2>
                  <Button
                    onClick={handleSaveInfo}
                    disabled={!isDirtyInfo || isSavingInfo}
                    variant={isDirtyInfo ? "solid" : "outline"}
                    leftIcon={<Save className="w-3.5 h-3.5" />}
                    className={cn(
                      "text-xs py-1.5 px-3 rounded-xl",
                      isDirtyInfo && "bg-orange-500 hover:bg-orange-600 text-white"
                    )}
                  >
                    {isSavingInfo ? "Сохранение..." : "Сохранить"}
                  </Button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Название</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Бюджет (₸)</label>
                      <input
                        type="number"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Дедлайн</label>
                      <input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Адрес объекта</label>
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Например: ул. Достык 12"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Ссылка 2GIS</label>
                      <input
                        value={twoGisUrl}
                        onChange={(e) => setTwoGisUrl(e.target.value)}
                        placeholder="https://go.2gis.com/..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 block mb-1">
                      Заметки / Вся важная инфа
                    </label>
                    <textarea
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Габариты, материалы, договорённости, нюансы монтажа..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 font-medium text-slate-800 outline-none focus:border-orange-500 resize-y"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── ВКЛАДКА 2: ХРАНИЛИЩЕ ФАЙЛОВ ── */}
          {activeTab === "files" && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["ALL", ...Object.keys(FILE_CATEGORY_LABELS)] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        triggerHaptic("light");
                        setFileFilter(cat as "ALL" | FileCategory);
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer",
                        fileFilter === cat
                          ? "bg-slate-900 text-white"
                          : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60"
                      )}
                    >
                      {cat === "ALL" ? `Все (${allProjectFiles.length})` : FILE_CATEGORY_LABELS[cat as FileCategory]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as FileCategory)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none"
                  >
                    {Object.entries(FILE_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleUploadFiles}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploading ? "Загрузка..." : "Загрузить"}
                  </button>
                </div>
              </div>

              {filteredFiles.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400">
                  В этой категории пока нет файлов.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredFiles.map((file) => {
                    const isImage = file.mimeType.startsWith("image/");
                    return (
                      <div
                        key={file.id}
                        className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 hover:border-orange-300 transition flex items-center justify-between gap-3"
                      >
                        <div
                          onClick={() => {
                            triggerHaptic("light");
                            setViewerFileId(file.id);
                          }}
                          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                        >
                          {isImage ? (
                            <img
                              src={file.url}
                              alt={file.name}
                              className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5 text-orange-500" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="font-bold text-xs text-slate-900 truncate block">
                              {file.name}
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                              {FILE_CATEGORY_LABELS[file.category]} · {file.origin}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition"
                            title="Открыть оригинал"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          {file.isDirect && (
                            <button
                              onClick={() => handleDeleteFile(file.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              title="Удалить файл"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── ВКЛАДКА 3: ДЕНЬГИ ОБЪЕКТА ── */}
          {canSeeFinance && activeTab === "finance" && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-black uppercase text-slate-900 tracking-wider flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-orange-500" />
                  Финансы проекта
                </h2>
                <button
                  type="button"
                  onClick={() => router.push("/admin/finance")}
                  className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Раздел Финансы <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Договор</span>
                  <span className="text-sm font-black text-slate-900">{totalContract.toLocaleString("ru")} ₸</span>
                </div>
                <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200/60">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase block">Оплачено</span>
                  <span className="text-sm font-black text-emerald-700">{totalPaid.toLocaleString("ru")} ₸</span>
                </div>
                <div className="bg-rose-50/60 p-3.5 rounded-2xl border border-rose-200/60">
                  <span className="text-[10px] font-bold text-rose-600 uppercase block">Расходы</span>
                  <span className="text-sm font-black text-rose-700">{totalExpenses.toLocaleString("ru")} ₸</span>
                </div>
                <div className="bg-orange-50/60 p-3.5 rounded-2xl border border-orange-200/60">
                  <span className="text-[10px] font-bold text-orange-600 uppercase block">Прибыль</span>
                  <span className="text-sm font-black text-orange-700">{totalProfit.toLocaleString("ru")} ₸</span>
                </div>
              </div>

              {/* Быстрая форма прихода / расхода прямо в проекте */}
              <form
                onSubmit={handleRecordTransaction}
                className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTxType("EXPENSE_COMPANY")}
                    className={cn(
                      "px-3 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer",
                      txType === "EXPENSE_COMPANY"
                        ? "bg-rose-600 text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    )}
                  >
                    − Расход по объекту
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType("INCOME")}
                    className={cn(
                      "px-3 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer",
                      txType === "INCOME"
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    )}
                  >
                    + Оплата / Задаток
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="number"
                    min="1"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="Сумма (₸)"
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
                  />
                  <input
                    value={txDescription}
                    onChange={(e) => setTxDescription(e.target.value)}
                    placeholder="Назначение (акрил, монтаж, аванс...)"
                    className="sm:col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-orange-500"
                  />
                  {financeAccounts.length > 0 && (
                    <select
                      value={txAccountId}
                      onChange={(e) => setTxAccountId(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
                    >
                      {financeAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingTx || !txAmount || !txDescription.trim()}
                  className="bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  {isSubmittingTx ? "Проведение..." : "Провести операцию"}
                </button>
              </form>

              {allTransactions.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  По этому проекту пока нет проведённых транзакций в журнале финансов.
                </div>
              ) : (
                <div className="space-y-2">
                  {allTransactions.map((tx) => {
                    const isIncome = tx.type === "INCOME";
                    return (
                      <div
                        key={tx.id}
                        className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            {tx.description || tx.category?.name || (isIncome ? "Поступление" : "Расход")}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {new Date(tx.transactionDate).toLocaleDateString("ru-RU")} · {tx.account?.name || "Счёт"} · {tx.leadName}
                          </div>
                        </div>
                        <span
                          className={cn(
                            "font-black shrink-0",
                            isIncome ? "text-emerald-600" : "text-rose-600"
                          )}
                        >
                          {isIncome ? "+" : "−"}
                          {tx.amount.toLocaleString("ru")} ₸
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── ВКЛАДКА 4: СДЕЛКИ И СМЕТЫ ── */}
          {activeTab === "leads" && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4">
              <h2 className="text-sm font-black uppercase text-slate-900 tracking-wider border-b border-slate-100 pb-3">
                Связанные сделки и сметы ({project.leads.length})
              </h2>

              {project.leads.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">
                  К проекту ещё не привязаны заявки.
                </div>
              ) : (
                <div className="space-y-4">
                  {project.leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">{lead.name}</h4>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" /> {lead.phone}
                            </span>
                            {lead.address && <span>• {lead.address}</span>}
                          </div>
                        </div>

                        <Button
                          onClick={() => {
                            triggerHaptic("light");
                            router.push(`/admin/leads/${lead.id}`);
                          }}
                          variant="solid"
                          leftIcon={<ExternalLink className="w-3 h-3 text-orange-400" />}
                          className="text-[11px] font-extrabold py-1.5 px-3 bg-slate-900 text-white hover:bg-slate-800 shrink-0 whitespace-nowrap"
                        >
                          Карточка заявки
                        </Button>
                      </div>

                      {lead.estimate && lead.estimate.items.length > 0 && (
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                            <span className="flex items-center gap-1.5">
                              <FileCheck className="w-3.5 h-3.5 text-orange-500" /> Смета ({lead.estimate.items.length} поз.)
                            </span>
                            <span>
                              {lead.estimate.items
                                .reduce((a, b) => a + b.sellPrice * b.quantity, 0)
                                .toLocaleString("ru")}{" "}
                              ₸
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 space-y-1">
                            {lead.estimate.items.slice(0, 4).map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between border-b border-slate-50 pb-0.5"
                              >
                                <span>
                                  • {item.name} ({item.quantity} шт.)
                                </span>
                                <span className="font-semibold">
                                  {(item.sellPrice * item.quantity).toLocaleString("ru")} ₸
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── ВКЛАДКА 5 (ТОЛЬКО НА МОБИЛКЕ): ЛЕНТА ── */}
          {activeTab === "comments" && <div className="lg:hidden">{renderFeedPanel()}</div>}
        </div>

        {/* ПОСТОЯННАЯ ПРАВАЯ КОЛОНКА НА ДЕСКТОПЕ: ЛЕНТА КОММЕНТАРИЕВ */}
        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6">
          {renderFeedPanel()}
        </div>
      </div>

      {/* МОДАЛКА ПРОСМОТРА МЕДИАФАЙЛОВ */}
      {viewerFileId && (
        <MediaViewerModal
          isOpen={!!viewerFileId}
          onClose={() => setViewerFileId(null)}
          files={allProjectFiles as any}
          initialFileId={viewerFileId}
        />
      )}
    </div>
  );
}
