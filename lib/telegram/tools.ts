import {
  FileCategory,
  LeadStatus,
  PartnerName,
  TaskPriority,
  TaskStage,
  TaskStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendTelegramMediaGroup } from "./api";
import { getRecentPhotos, isFinanceAuthorizedUser } from "./context";

export interface ToolContext {
  botToken: string;
  chatId: string | number;
  threadId?: number;
  userId?: number;
  authorName: string;
}

export interface GeminiToolDefinition {
  type: "function";
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export const CRM_TOOLS: GeminiToolDefinition[] = [
  {
    type: "function",
    name: "search_leads",
    description:
      "Поиск заказов/заявок в CRM по имени клиента, названию компании, номеру телефона, адресу, размерам или описанию.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Поисковый запрос (имя, телефон, адрес, ключевое слово из заказа)",
        },
        status: {
          type: "string",
          enum: [
            "NEW",
            "IN_PROGRESS",
            "ESTIMATE",
            "PROCESSED",
            "COMPLETED",
            "CANCELLED",
            "UNPROCESSED",
          ],
          description: "Необязательный фильтр по статусу заказа",
        },
        limit: {
          type: "integer",
          description: "Максимум результатов (по умолчанию 5, не более 10)",
        },
      },
      required: ["query"],
    },
  },
  {
    type: "function",
    name: "get_lead_details",
    description:
      "Получить подробную информацию по конкретному заказу/лиду: контакты, адрес, размеры/ТЗ (calcDetails), смету, сроки, задачи, заметки и список прикреплённых фото.",
    parameters: {
      type: "object",
      properties: {
        leadId: {
          type: "string",
          description: "UUID заказа (Lead.id)",
        },
      },
      required: ["leadId"],
    },
  },
  {
    type: "function",
    name: "send_lead_photos",
    description:
      "Отправить прикреплённые к заказу фотографии (замеры, макеты, фото объекта) прямо в текущий чат/ветку Telegram.",
    parameters: {
      type: "object",
      properties: {
        leadId: {
          type: "string",
          description: "UUID заказа (Lead.id)",
        },
        category: {
          type: "string",
          enum: ["MEASUREMENT", "SKETCH", "CONTRACT", "INVOICE", "OTHER"],
          description: "Необязательный фильтр по категории файлов",
        },
      },
      required: ["leadId"],
    },
  },
  {
    type: "function",
    name: "get_tasks",
    description:
      "Получить список планов и задач цеха/менеджеров из CRM (CrmTask) с этапами, приоритетами и дедлайнами.",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"],
          description: "Фильтр по статусу задачи (если не указан — возвращает активные TODO и IN_PROGRESS)",
        },
        stage: {
          type: "string",
          enum: [
            "MEASUREMENT",
            "SUPPLY",
            "PRODUCTION",
            "ASSEMBLY",
            "INSTALLATION",
            "HANDOVER",
            "GENERAL",
          ],
          description: "Этап производства",
        },
        assignee: {
          type: "string",
          enum: ["DANIIL", "ELISEY"],
          description: "Ответственный партнёр",
        },
        leadId: {
          type: "string",
          description: "Фильтр по конкретному заказу",
        },
        limit: {
          type: "integer",
          description: "Количество задач (по умолчанию 10)",
        },
      },
    },
  },
  {
    type: "function",
    name: "create_task",
    description:
      "Создать новый план или задачу в CRM (CrmTask), при необходимости привязав к заказу, этапу производства и сроку.",
    parameters: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Короткое понятное название плана/задачи",
        },
        description: {
          type: "string",
          description: "Подробности: размеры, материалы, адрес, требования",
        },
        leadId: {
          type: "string",
          description: "UUID заказа (если задача по конкретному заказу)",
        },
        stage: {
          type: "string",
          enum: [
            "MEASUREMENT",
            "SUPPLY",
            "PRODUCTION",
            "ASSEMBLY",
            "INSTALLATION",
            "HANDOVER",
            "GENERAL",
          ],
          description: "Этап: MEASUREMENT (замер), SUPPLY (закуп), PRODUCTION (раскрой/фрезеровка), ASSEMBLY (сборка), INSTALLATION (монтаж), HANDOVER (сдача), GENERAL (общие)",
        },
        priority: {
          type: "string",
          enum: ["URGENT", "HIGH", "NORMAL", "LOW"],
          description: "Приоритет задачи",
        },
        dueDate: {
          type: "string",
          description: "Дедлайн в формате ISO YYYY-MM-DD или YYYY-MM-DDTHH:mm:ss",
        },
        assignee: {
          type: "string",
          enum: ["DANIIL", "ELISEY"],
          description: "Ответственный партнёр",
        },
      },
      required: ["title"],
    },
  },
  {
    type: "function",
    name: "update_task_status",
    description: "Изменить статус задачи/плана в CRM (например, отметить выполненной DONE).",
    parameters: {
      type: "object",
      properties: {
        taskId: { type: "string", description: "UUID задачи" },
        status: {
          type: "string",
          enum: ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"],
        },
      },
      required: ["taskId", "status"],
    },
  },
  {
    type: "function",
    name: "update_lead_details",
    description:
      "Обновить данные заказа в CRM: размеры/детали (calcDetails), адрес, дату замера, дедлайн, цену, статус или заметку. Всегда фиксирует изменение в истории заказа.",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "UUID заказа" },
        calcDetails: {
          type: "string",
          description: "Обновлённые размеры, материалы и тех. детали вывески",
        },
        address: { type: "string", description: "Адрес объекта/замера" },
        appointmentDate: {
          type: "string",
          description: "Дата и время замера (ISO формат)",
        },
        deadline: {
          type: "string",
          description: "Срок сдачи заказа (ISO формат)",
        },
        offeredPrice: {
          type: "number",
          description: "Озвученная клиенту стоимость в тенге",
        },
        comment: {
          type: "string",
          description: "Заметки менеджера",
        },
        status: {
          type: "string",
          enum: [
            "NEW",
            "IN_PROGRESS",
            "ESTIMATE",
            "PROCESSED",
            "COMPLETED",
            "CANCELLED",
            "UNPROCESSED",
          ],
        },
        activityNote: {
          type: "string",
          description: "Краткое описание, что изменилось, для ленты активности",
        },
      },
      required: ["leadId"],
    },
  },
  {
    type: "function",
    name: "add_lead_note",
    description: "Добавить заметку или результат созвона/замера в историю заказа (LeadActivity).",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "UUID заказа" },
        text: { type: "string", description: "Текст заметки" },
        type: {
          type: "string",
          enum: ["NOTE", "CALL", "MEETING"],
          description: "Тип активности",
        },
      },
      required: ["leadId", "text"],
    },
  },
  {
    type: "function",
    name: "attach_recent_photo_to_lead",
    description:
      "Прикрепить одно или несколько недавно отправленных в этот чат/ветку фотографий к заказу в CRM (LeadFile).",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "UUID заказа" },
        category: {
          type: "string",
          enum: ["MEASUREMENT", "SKETCH", "CONTRACT", "INVOICE", "OTHER"],
          description: "Категория файла: MEASUREMENT (замер), SKETCH (макет/эскиз), CONTRACT (договор), INVOICE (счет/акт), OTHER",
        },
        fileName: {
          type: "string",
          description: "Понятное название файла (например: Замер_фасада_PolBar.jpg)",
        },
        count: {
          type: "integer",
          description: "Сколько последних фото из чата прикрепить (по умолчанию 1, либо все недавние)",
        },
      },
      required: ["leadId"],
    },
  },
  {
    type: "function",
    name: "get_warehouse_stock",
    description: "Проверить остатки материалов на складе цеха (акрил, ПВХ, светодиоды, профили и т.д.).",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Название или категория материала" },
      },
      required: ["query"],
    },
  },
  {
    type: "function",
    name: "get_finance_summary",
    description:
      "Получить текущий баланс кассы компании и сумму выводов партнёров. Доступно только руководителям.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
];

function parseOptionalDate(raw?: string): Date | undefined {
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export async function executeCrmTool(
  name: string,
  args: Record<string, unknown>,
  ctx: ToolContext
): Promise<Record<string, unknown>> {
  try {
    switch (name) {
      case "search_leads": {
        const query = String(args.query || "").trim();
        const status = typeof args.status === "string" ? (args.status as LeadStatus) : undefined;
        const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
        const cleanDigits = query.replace(/[^0-9]/g, "");

        const leads = await prisma.lead.findMany({
          where: {
            deletedAt: null,
            ...(status ? { status } : {}),
            ...(query
              ? {
                  OR: [
                    { name: { contains: query, mode: "insensitive" } },
                    { address: { contains: query, mode: "insensitive" } },
                    { calcDetails: { contains: query, mode: "insensitive" } },
                    { comment: { contains: query, mode: "insensitive" } },
                    ...(cleanDigits.length >= 4 ? [{ phone: { contains: cleanDigits } }] : []),
                  ],
                }
              : {}),
          },
          take: limit,
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            name: true,
            phone: true,
            status: true,
            address: true,
            offeredPrice: true,
            revenue: true,
            deadline: true,
            appointmentDate: true,
            calcDetails: true,
            _count: { select: { files: true, tasks: true } },
          },
        });

        return {
          count: leads.length,
          leads: leads.map((l) => ({
            ...l,
            crmUrl: `https://crm.adlight.kz/leads/${l.id}`,
          })),
        };
      }

      case "get_lead_details": {
        const leadId = String(args.leadId || "").trim();
        if (!leadId) return { error: "leadId обязателен" };

        const lead = await prisma.lead.findUnique({
          where: { id: leadId },
          include: {
            files: {
              orderBy: { createdAt: "desc" },
              take: 15,
              select: { id: true, name: true, category: true, url: true, mimeType: true },
            },
            activities: {
              orderBy: { createdAt: "desc" },
              take: 5,
              select: { createdAt: true, text: true, author: true, type: true },
            },
            tasks: {
              orderBy: { createdAt: "desc" },
              take: 10,
              select: { id: true, title: true, status: true, stage: true, priority: true, dueDate: true },
            },
            estimate: {
              include: {
                items: {
                  select: { name: true, quantity: true, unit: true, costPrice: true, sellPrice: true },
                },
              },
            },
          },
        });

        if (!lead) return { error: "Заказ не найден" };
        return {
          ...lead,
          crmUrl: `https://crm.adlight.kz/leads/${lead.id}`,
        };
      }

      case "send_lead_photos": {
        const leadId = String(args.leadId || "").trim();
        const category =
          typeof args.category === "string" ? (args.category as FileCategory) : undefined;

        const lead = await prisma.lead.findUnique({
          where: { id: leadId },
          select: {
            name: true,
            files: {
              where: {
                mimeType: { startsWith: "image/" },
                ...(category ? { category } : {}),
              },
              orderBy: { createdAt: "desc" },
              take: 10,
              select: { url: true, name: true, category: true },
            },
          },
        });

        if (!lead) return { error: "Заказ не найден" };
        if (lead.files.length === 0) {
          return { sent: 0, message: "У этого заказа нет сохранённых фотографий" };
        }

        const urls = lead.files.map((f) => f.url);
        const sent = await sendTelegramMediaGroup(
          ctx.botToken,
          ctx.chatId,
          urls,
          `📸 Фото по заказу <b>${lead.name}</b> (${urls.length} шт.)`,
          { threadId: ctx.threadId }
        );

        return {
          sent: sent ? urls.length : 0,
          files: lead.files.map((f) => ({ name: f.name, category: f.category })),
        };
      }

      case "get_tasks": {
        const status =
          typeof args.status === "string" ? (args.status as TaskStatus) : undefined;
        const stage =
          typeof args.stage === "string" ? (args.stage as TaskStage) : undefined;
        const assignee =
          typeof args.assignee === "string" ? (args.assignee as PartnerName) : undefined;
        const leadId = typeof args.leadId === "string" ? args.leadId : undefined;
        const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 25);

        const tasks = await prisma.crmTask.findMany({
          where: {
            ...(status ? { status } : { status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] } }),
            ...(stage ? { stage } : {}),
            ...(assignee ? { assignee } : {}),
            ...(leadId ? { leadId } : {}),
          },
          take: limit,
          orderBy: [{ priority: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
          include: {
            lead: { select: { id: true, name: true, address: true } },
            subtasks: { select: { title: true, isCompleted: true } },
          },
        });

        return { count: tasks.length, tasks };
      }

      case "create_task": {
        const title = String(args.title || "").trim();
        if (!title) return { error: "title обязателен" };

        const stage =
          typeof args.stage === "string" ? (args.stage as TaskStage) : TaskStage.GENERAL;
        const priority =
          typeof args.priority === "string"
            ? (args.priority as TaskPriority)
            : TaskPriority.NORMAL;
        const assignee =
          typeof args.assignee === "string" ? (args.assignee as PartnerName) : undefined;
        const leadId = typeof args.leadId === "string" ? args.leadId : undefined;
        const dueDate = parseOptionalDate(
          typeof args.dueDate === "string" ? args.dueDate : undefined
        );

        const task = await prisma.crmTask.create({
          data: {
            title,
            description: typeof args.description === "string" ? args.description : undefined,
            stage,
            priority,
            dueDate,
            assignee,
            leadId,
          },
        });

        return { created: true, task };
      }

      case "update_task_status": {
        const taskId = String(args.taskId || "").trim();
        const status = args.status as TaskStatus;
        if (!taskId || !status) return { error: "taskId и status обязательны" };

        const updated = await prisma.crmTask.update({
          where: { id: taskId },
          data: {
            status,
            completedAt: status === TaskStatus.DONE ? new Date() : null,
          },
        });

        return { updated: true, task: updated };
      }

      case "update_lead_details": {
        const leadId = String(args.leadId || "").trim();
        if (!leadId) return { error: "leadId обязателен" };

        const data: Record<string, unknown> = {};
        if (typeof args.calcDetails === "string") data.calcDetails = args.calcDetails;
        if (typeof args.address === "string") data.address = args.address;
        if (typeof args.comment === "string") data.comment = args.comment;
        if (typeof args.offeredPrice === "number") data.offeredPrice = args.offeredPrice;
        if (typeof args.status === "string") data.status = args.status as LeadStatus;

        const appointmentDate = parseOptionalDate(
          typeof args.appointmentDate === "string" ? args.appointmentDate : undefined
        );
        if (appointmentDate) data.appointmentDate = appointmentDate;

        const deadline = parseOptionalDate(
          typeof args.deadline === "string" ? args.deadline : undefined
        );
        if (deadline) data.deadline = deadline;

        if (Object.keys(data).length === 0) {
          return { error: "Не передано ни одного поля для обновления" };
        }

        const noteText =
          typeof args.activityNote === "string" && args.activityNote.trim()
            ? args.activityNote.trim()
            : `Обновлено через Telegram-бота (${Object.keys(data).join(", ")})`;

        const [updated] = await prisma.$transaction([
          prisma.lead.update({
            where: { id: leadId },
            data,
            select: {
              id: true,
              name: true,
              status: true,
              address: true,
              calcDetails: true,
              offeredPrice: true,
              appointmentDate: true,
              deadline: true,
              comment: true,
            },
          }),
          prisma.leadActivity.create({
            data: {
              leadId,
              text: noteText,
              author: ctx.authorName,
              type: typeof args.status === "string" ? "STATUS_CHANGE" : "NOTE",
            },
          }),
        ]);

        return {
          updated: true,
          lead: updated,
          crmUrl: `https://crm.adlight.kz/leads/${updated.id}`,
        };
      }

      case "add_lead_note": {
        const leadId = String(args.leadId || "").trim();
        const text = String(args.text || "").trim();
        if (!leadId || !text) return { error: "leadId и text обязательны" };

        const type = typeof args.type === "string" ? args.type : "NOTE";
        const activity = await prisma.leadActivity.create({
          data: {
            leadId,
            text,
            author: ctx.authorName,
            type,
          },
        });

        return { created: true, activity };
      }

      case "attach_recent_photo_to_lead": {
        const leadId = String(args.leadId || "").trim();
        if (!leadId) return { error: "leadId обязателен" };

        const recent = getRecentPhotos(ctx.chatId, ctx.threadId);
        if (recent.length === 0) {
          return { error: "В этой ветке нет недавно загруженных фото" };
        }

        const count = Math.min(Math.max(Number(args.count) || 1, 1), recent.length);
        const category =
          typeof args.category === "string"
            ? (args.category as FileCategory)
            : FileCategory.MEASUREMENT;
        const customName = typeof args.fileName === "string" ? args.fileName.trim() : "";

        const targetPhotos = recent.slice(0, count);
        const createdFiles = await prisma.$transaction(
          targetPhotos.map((photo, idx) =>
            prisma.leadFile.create({
              data: {
                leadId,
                name: customName
                  ? count > 1
                    ? `${customName}_${idx + 1}.jpg`
                    : customName
                  : `Фото из Telegram (${new Date(photo.uploadedAt).toLocaleDateString("ru-RU")})`,
                url: photo.url,
                fileKey: photo.fileKey,
                size: photo.size,
                mimeType: photo.mimeType,
                category,
              },
            })
          )
        );

        await prisma.leadActivity.create({
          data: {
            leadId,
            text: `Прикреплено фото из Telegram (${createdFiles.length} шт., категория: ${category})`,
            author: ctx.authorName,
            type: "NOTE",
          },
        });

        return { attached: createdFiles.length, files: createdFiles };
      }

      case "get_warehouse_stock": {
        const query = String(args.query || "").trim();
        const items = await prisma.warehouseItem.findMany({
          where: query
            ? {
                OR: [
                  { name: { contains: query, mode: "insensitive" } },
                  { category: { contains: query, mode: "insensitive" } },
                ],
              }
            : undefined,
          take: 15,
          orderBy: { name: "asc" },
          select: {
            name: true,
            category: true,
            quantity: true,
            unit: true,
            minStock: true,
            location: true,
          },
        });
        return { count: items.length, items };
      }

      case "get_finance_summary": {
        if (!isFinanceAuthorizedUser(ctx.userId)) {
          return {
            error: "Доступ к финансовым показателям ограничен для вашего Telegram ID.",
          };
        }

        const [state, withdrawals] = await Promise.all([
          prisma.companyState.findUnique({ where: { id: "global" } }),
          prisma.dbTransaction.groupBy({
            by: ["partner"],
            where: { type: "WITHDRAWAL_PARTNER" },
            _sum: { amount: true },
          }),
        ]);

        return {
          cashbox: state?.cashbox || 0,
          daniilWithdrawn:
            withdrawals.find((w) => w.partner === "DANIIL")?._sum.amount || 0,
          eliseyWithdrawn:
            withdrawals.find((w) => w.partner === "ELISEY")?._sum.amount || 0,
        };
      }

      default:
        return { error: `Неизвестный инструмент: ${name}` };
    }
  } catch (err) {
    console.error(`[Telegram Tool Error] ${name}:`, err);
    return { error: err instanceof Error ? err.message : "Ошибка выполнения операции в БД" };
  }
}
