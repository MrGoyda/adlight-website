"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  FileCategory,
  ProjectStatus,
  TaskPriority,
  TaskStage,
  TaskStatus,
  UserRole,
} from "@prisma/client";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { r2Client, R2_BUCKET_NAME } from "@/lib/r2";
import { requireActiveUser, requireUserWithRole } from "@/lib/currentUser";
import {
  recordExpense,
  recordIncome,
} from "@/app/admin/finance/actions";

/**
 * Обновление паспорта проекта (статус, заметки, адрес, 2GIS, дедлайн, бюджет)
 */
export async function updateProjectData(projectId: string, rawJson: string) {
  try {
    const user = await requireActiveUser();
    const data = JSON.parse(rawJson) as {
      title?: string;
      status?: ProjectStatus;
      budget?: number;
      notes?: string | null;
      address?: string | null;
      twoGisUrl?: string | null;
      deadline?: string | null;
    };

    const parsedDeadline =
      data.deadline === undefined
        ? undefined
        : data.deadline
          ? new Date(data.deadline)
          : null;

    await prisma.project.update({
      where: { id: projectId },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.status && { status: data.status }),
        ...(data.budget !== undefined && { budget: Number(data.budget) || 0 }),
        ...(data.notes !== undefined && { notes: data.notes?.trim() || null }),
        ...(data.address !== undefined && { address: data.address?.trim() || null }),
        ...(data.twoGisUrl !== undefined && { twoGisUrl: data.twoGisUrl?.trim() || null }),
        ...(parsedDeadline !== undefined && {
          deadline: parsedDeadline && !isNaN(parsedDeadline.getTime()) ? parsedDeadline : null,
        }),
      },
    });

    if (data.status) {
      await prisma.leadActivity.create({
        data: {
          projectId,
          type: "STATUS_CHANGE",
          text: `Статус проекта изменён на ${data.status}`,
          author: user.name || "Менеджер",
        },
      });
    }

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/projects");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка при обновлении проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось обновить проект" };
  }
}

/**
 * Удалить проект
 */
export async function deleteProject(projectId: string) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN]);
    await prisma.project.delete({
      where: { id: projectId },
    });

    revalidatePath("/admin/projects");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка при удалении проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось удалить проект" };
  }
}

/**
 * Добавить комментарий в ленту проекта
 */
export async function addProjectComment(
  projectId: string,
  text: string,
  type: "NOTE" | "CALL" | "MEETING" = "NOTE"
) {
  try {
    const user = await requireActiveUser();
    const cleanText = text.trim();
    if (!cleanText) return { error: "Текст комментария пуст" };

    const activity = await prisma.leadActivity.create({
      data: {
        projectId,
        text: cleanText,
        type,
        author: user.name || "Менеджер",
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    return { success: true as const, data: JSON.parse(JSON.stringify(activity)) };
  } catch (error: unknown) {
    console.error("Ошибка добавления комментария проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось добавить комментарий" };
  }
}

/**
 * Сохранить запись о файле проекта, загруженном в R2
 */
export async function saveProjectFileRecord(
  projectId: string,
  fileData: {
    name: string;
    url: string;
    fileKey: string;
    size: number;
    mimeType: string;
    category: FileCategory;
  }
) {
  try {
    const user = await requireActiveUser();
    const record = await prisma.leadFile.create({
      data: {
        projectId,
        name: fileData.name,
        url: fileData.url,
        fileKey: fileData.fileKey,
        size: fileData.size,
        mimeType: fileData.mimeType,
        category: fileData.category,
      },
    });

    await prisma.leadActivity.create({
      data: {
        projectId,
        type: "NOTE",
        text: `Загружен файл: ${fileData.name}`,
        author: user.name || "Менеджер",
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/projects");
    return { success: true as const, data: JSON.parse(JSON.stringify(record)) };
  } catch (error: unknown) {
    console.error("Ошибка сохранения файла проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось привязать файл" };
  }
}

/**
 * Удалить файл проекта из R2 и БД
 */
export async function deleteProjectFile(fileId: string, projectId: string) {
  try {
    await requireActiveUser();
    const fileRecord = await prisma.leadFile.findUnique({
      where: { id: fileId },
    });

    if (!fileRecord) {
      return { error: "Файл не найден" };
    }

    try {
      await r2Client.send(
        new DeleteObjectCommand({
          Bucket: R2_BUCKET_NAME,
          Key: fileRecord.fileKey,
        })
      );
    } catch (r2Err) {
      console.warn("Ошибка удаления файла проекта из R2:", r2Err);
    }

    await prisma.leadFile.delete({
      where: { id: fileId },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/projects");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка удаления файла проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось удалить файл" };
  }
}

/**
 * Создать задачу / тудулист в рамках проекта
 */
export async function createProjectTask(
  projectId: string,
  data: {
    title: string;
    description?: string;
    stage?: TaskStage;
    priority?: TaskPriority;
    dueDate?: string | null;
    subtasks?: string[];
  }
) {
  try {
    await requireActiveUser();
    const title = data.title.trim();
    if (!title) return { error: "Название задачи обязательно" };

    const parsedDue = data.dueDate ? new Date(data.dueDate) : null;
    const validSubtasks = (data.subtasks || []).map((s) => s.trim()).filter(Boolean);

    const task = await prisma.crmTask.create({
      data: {
        projectId,
        title,
        description: data.description?.trim() || null,
        stage: data.stage || TaskStage.GENERAL,
        priority: data.priority || TaskPriority.NORMAL,
        dueDate: parsedDue && !isNaN(parsedDue.getTime()) ? parsedDue : null,
        ...(validSubtasks.length > 0
          ? {
              subtasks: {
                create: validSubtasks.map((st, idx) => ({
                  title: st,
                  order: idx,
                })),
              },
            }
          : {}),
      },
      include: {
        subtasks: { orderBy: { order: "asc" } },
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/tasks");
    return { success: true as const, data: JSON.parse(JSON.stringify(task)) };
  } catch (error: unknown) {
    console.error("Ошибка создания задачи проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось создать задачу" };
  }
}

/**
 * Переключить статус задачи проекта
 */
export async function toggleProjectTaskStatus(
  taskId: string,
  projectId: string,
  status: TaskStatus
) {
  try {
    await requireActiveUser();
    await prisma.crmTask.update({
      where: { id: taskId },
      data: {
        status,
        completedAt: status === TaskStatus.DONE ? new Date() : null,
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/tasks");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка обновления статуса задачи:", error);
    return { error: error instanceof Error ? error.message : "Не удалось обновить задачу" };
  }
}

/**
 * Переключить подзадачу чек-листа
 */
export async function toggleProjectSubtask(
  subtaskId: string,
  projectId: string,
  isCompleted: boolean
) {
  try {
    await requireActiveUser();
    await prisma.crmSubtask.update({
      where: { id: subtaskId },
      data: { isCompleted },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/tasks");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка обновления подзадачи:", error);
    return { error: error instanceof Error ? error.message : "Не удалось обновить пункт" };
  }
}

/**
 * Добавить подпункт в задачу проекта
 */
export async function addProjectSubtask(
  taskId: string,
  projectId: string,
  title: string
) {
  try {
    await requireActiveUser();
    const clean = title.trim();
    if (!clean) return { error: "Пустой пункт" };

    const count = await prisma.crmSubtask.count({ where: { taskId } });
    const subtask = await prisma.crmSubtask.create({
      data: {
        taskId,
        title: clean,
        order: count,
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/tasks");
    return { success: true as const, data: JSON.parse(JSON.stringify(subtask)) };
  } catch (error: unknown) {
    console.error("Ошибка добавления подзадачи:", error);
    return { error: error instanceof Error ? error.message : "Не удалось добавить пункт" };
  }
}

/**
 * Удалить задачу проекта
 */
export async function deleteProjectTask(taskId: string, projectId: string) {
  try {
    await requireActiveUser();
    await prisma.crmTask.delete({ where: { id: taskId } });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/tasks");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка удаления задачи проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось удалить задачу" };
  }
}

/**
 * Записать приход или расход по проекту (вызывает финансовые экшены и фиксирует в ленте проекта)
 */
export async function recordProjectTransaction(
  projectId: string,
  data: {
    type: "INCOME" | "EXPENSE_COMPANY";
    amount: number;
    description: string;
    accountId?: string;
    leadId?: string;
  }
) {
  try {
    const user = await requireActiveUser();
    const amount = Number(data.amount);
    const description = data.description.trim();
    if (!amount || amount <= 0) return { error: "Укажите сумму больше нуля" };
    if (!description) return { error: "Укажите комментарий / назначение" };

    let resolvedLeadId = data.leadId;
    if (!resolvedLeadId) {
      const firstLead = await prisma.lead.findFirst({
        where: { projectId, deletedAt: null },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      resolvedLeadId = firstLead?.id;
    }

    let resolvedAccountId = data.accountId;
    if (!resolvedAccountId) {
      const defAcc =
        (await prisma.financeAccount.findFirst({
          where: { isArchived: false, isDefault: true },
          select: { id: true },
        })) ||
        (await prisma.financeAccount.findFirst({
          where: { isArchived: false },
          select: { id: true },
        }));
      resolvedAccountId = defAcc?.id;
    }

    if (!resolvedAccountId) {
      return { error: "Не найден активный счёт для проведения операции" };
    }

    const res =
      data.type === "INCOME"
        ? await recordIncome({
            amount,
            description,
            accountId: resolvedAccountId,
            leadId: resolvedLeadId || undefined,
          })
        : await recordExpense({
            amount,
            description,
            accountId: resolvedAccountId,
            leadId: resolvedLeadId || undefined,
          });

    if ("error" in res && res.error) {
      return { error: res.error };
    }

    await prisma.leadActivity.create({
      data: {
        projectId,
        leadId: resolvedLeadId || null,
        type: "NOTE",
        text: `${data.type === "INCOME" ? "💰 Поступление" : "💸 Расход"}: ${amount.toLocaleString("ru")} ₸ — ${description}`,
        author: user.name || "Менеджер",
      },
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/finance");
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Ошибка записи транзакции проекта:", error);
    return { error: error instanceof Error ? error.message : "Не удалось провести операцию" };
  }
}
