"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCategory, ProjectStatus, TaskStage, TaskStatus } from "@prisma/client";
import {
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
} from "lucide-react";
import Button from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import MediaViewerModal from "@/app/admin/leads/[id]/_components/MediaViewerModal";
import CrmBreadcrumbs from "@/components/ui/CrmBreadcrumbs";
import {
  addProjectComment,
  addProjectSubtask,
  createProjectTask,
  deleteProjectFile,
  deleteProjectTask,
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
      revenue: number;
      expenses: number;
      comment: string | null;
      address: string | null;
      files: FileItem[];
      activities: ActivityItem[];
      tasks: TaskItem[];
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

type TabKey = "overview" | "files" | "comments" | "leads";

export default function ProjectDetailPage({ project }: ProjectDetailProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [viewerFileId, setViewerFileId] = useState<string | null>(null);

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
  const [newTaskStage, setNewTaskStage] = useState<TaskStage>(TaskStage.GENERAL);
  const [newTaskSubtasks, setNewTaskSubtasks] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});

  // Файлы
  const [fileFilter, setFileFilter] = useState<"ALL" | FileCategory>("ALL");
  const [uploadCategory, setUploadCategory] = useState<FileCategory>(FileCategory.SKETCH);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Комментарии
  const [commentText, setCommentText] = useState("");
  const [commentType, setCommentType] = useState<"NOTE" | "CALL" | "MEETING">("NOTE");
  const [isSendingComment, setIsSendingComment] = useState(false);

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

  // Объединённые задачи проекта и его лидов (без дублей)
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

  const totalRevenue = project.leads.reduce((acc, l) => acc + l.revenue, 0);
  const totalExpenses = project.leads.reduce((acc, l) => acc + l.expenses, 0);
  const totalProfit = totalRevenue - totalExpenses;
  const openTasksCount = allTasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED").length;

  const isDirtyInfo =
    title !== project.title ||
    address !== (project.address || "") ||
    twoGisUrl !== (project.twoGisUrl || "") ||
    deadline !== (project.deadline ? project.deadline.slice(0, 10) : "") ||
    budget !== String(project.budget || 0) ||
    notes !== (project.notes || "");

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
    }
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

  return (
    <div className="space-y-6 select-none pb-16">
      <CrmBreadcrumbs
        items={[
          { label: "Проекты", href: "/admin/projects" },
          { label: project.title },
        ]}
      />

      {/* ── ШАПКА ПРОЕКТА ── */}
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

            {(project.address || project.twoGisUrl) && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                {project.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {project.address}
                  </span>
                )}
                {project.twoGisUrl && (
                  <a
                    href={project.twoGisUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    Открыть в 2GIS <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Компактная фин. сводка */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="bg-slate-50 border border-slate-200/80 px-4 py-2.5 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Бюджет</span>
              <span className="text-sm font-black text-slate-900">
                {project.budget.toLocaleString("ru")} ₸
              </span>
            </div>
            {totalRevenue > 0 && (
              <div className="bg-emerald-50/70 border border-emerald-200/60 px-4 py-2.5 rounded-2xl">
                <span className="text-[10px] font-bold text-emerald-600 uppercase block">Выручка</span>
                <span className="text-sm font-black text-emerald-700">
                  {totalRevenue.toLocaleString("ru")} ₸
                </span>
              </div>
            )}
            {totalProfit !== 0 && (
              <div className="bg-orange-50/60 border border-orange-200/60 px-4 py-2.5 rounded-2xl">
                <span className="text-[10px] font-bold text-orange-600 uppercase block">Прибыль</span>
                <span className="text-sm font-black text-orange-700">
                  {totalProfit.toLocaleString("ru")} ₸
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── ВКЛАДКИ (APPLE SEGMENTED TABS) ── */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 no-scrollbar">
          {[
            { id: "overview" as const, label: "Обзор и Задачи", count: openTasksCount, icon: ListTodo },
            { id: "files" as const, label: "Хранилище файлов", count: allProjectFiles.length, icon: Paperclip },
            { id: "comments" as const, label: "Комментарии", count: allActivities.length, icon: MessageSquare },
            { id: "leads" as const, label: "Сделки и Сметы", count: project.leads.length, icon: FileCheck },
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

      {/* ── ВКЛАДКА 1: ОБЗОР И ЗАДАЧИ ── */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Паспорт и вся инфа объекта (5/12) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-4 h-fit">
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

              <div>
                <label className="font-bold text-slate-500 block mb-1">Адрес объекта</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Например: ул. Достык 12, ЖК..."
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

              <div>
                <label className="font-bold text-slate-500 block mb-1">
                  Заметки / ТЗ / Вся важная инфа
                </label>
                <textarea
                  rows={6}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Габариты, материалы, договорённости, нюансы монтажа..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 font-medium text-slate-800 outline-none focus:border-orange-500 resize-y"
                />
              </div>
            </div>
          </div>

          {/* Тудулист и задачи проекта (7/12) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-orange-500" />
                Тудулист и задачи ({allTasks.length})
              </h2>
            </div>

            {/* Быстрое добавление задачи */}
            <form onSubmit={handleCreateTask} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Новая задача (например: Заказать акрил 3мм и блок питания)"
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
              <div className="text-center py-10 text-xs text-slate-400">
                Задач пока нет. Добавьте первую задачу выше или через Telegram-бота.
              </div>
            ) : (
              <div className="space-y-3">
                {allTasks.map((task) => {
                  const isDone = task.status === TaskStatus.DONE;
                  const doneSubs = task.subtasks.filter((s) => s.isCompleted).length;
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        "p-4 rounded-2xl border transition space-y-2.5",
                        isDone
                          ? "bg-slate-50/70 border-slate-200/60 opacity-75"
                          : "bg-slate-50 border-slate-200/80"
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
                                <span>
                                  Чек-лист: {doneSubs}/{task.subtasks.length}
                                </span>
                              )}
                              {task.dueDate && (
                                <span>До {new Date(task.dueDate).toLocaleDateString("ru-RU")}</span>
                              )}
                              {task.origin && (
                                <span className="text-orange-600">Этап: {task.origin}</span>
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

                      {task.description && (
                        <p className="text-[11px] text-slate-600 pl-6.5">{task.description}</p>
                      )}

                      {/* Подзадачи чек-листа */}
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

                        <div className="flex items-center gap-2 pt-1">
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
                            className="flex-1 bg-white/80 border border-slate-200/70 rounded-lg px-2.5 py-1 text-[11px] text-slate-700 outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
                {isUploading ? "Загрузка..." : "Загрузить файлы"}
              </button>
            </div>
          </div>

          {filteredFiles.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400">
              В этой категории пока нет файлов. Загрузите сюда эскизы, замеры, договоры или скиньте фото боту в Telegram.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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

      {/* ── ВКЛАДКА 3: КОММЕНТАРИИ И ИСТОРИЯ ── */}
      {activeTab === "comments" && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.015)] space-y-5">
          <form onSubmit={handleSendComment} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[
                  { id: "NOTE" as const, label: "Заметка" },
                  { id: "CALL" as const, label: "Звонок" },
                  { id: "MEETING" as const, label: "Встреча / Замер" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCommentType(t.id)}
                    className={cn(
                      "px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer",
                      commentType === t.id
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-orange-500" /> Синхронизировано с ИИ-ботом
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Напишите комментарий по проекту, договорённость с клиентом или заметку для цеха..."
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 outline-none focus:border-orange-500 resize-none"
              />
              <button
                type="submit"
                disabled={isSendingComment || !commentText.trim()}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-extrabold text-xs px-5 py-2 rounded-xl transition cursor-pointer shrink-0"
              >
                {isSendingComment ? "Отправка..." : "Добавить"}
              </button>
            </div>
          </form>

          {allActivities.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              Комментариев и событий пока нет.
            </div>
          ) : (
            <div className="space-y-3">
              {allActivities.map((act) => (
                <div
                  key={act.id}
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <div className="flex items-center gap-2 font-bold">
                      <span className="text-slate-900">{act.author || "Система"}</span>
                      {act.origin && (
                        <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] text-orange-600">
                          {act.origin}
                        </span>
                      )}
                    </div>
                    <span>{new Date(act.createdAt).toLocaleString("ru-RU")}</span>
                  </div>
                  <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {act.text}
                  </p>
                </div>
              ))}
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
