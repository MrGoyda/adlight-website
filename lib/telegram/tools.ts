import { revalidatePath } from "next/cache";
import {
  FileCategory,
  LeadStatus,
  PartnerName,
  PortfolioStatus,
  TaskPriority,
  TaskStage,
  TaskStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  calculateSignEstimate,
  type SignEstimatePreset,
  type SignLetterType,
} from "@/lib/estimates/calculateSignEstimate";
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
    name: "get_leads_stats",
    description:
      "Получить ТОЧНОЕ количество лидов/заявок в CRM по всем статусам (NEW, IN_PROGRESS, ESTIMATE, PROCESSED, COMPLETED, CANCELLED, UNPROCESSED) и в корзине (удалённых). Обязательно используй этот инструмент при любых вопросах 'сколько всего лидов', 'сколько в архиве/отмене/необработанных'.",
    parameters: {
      type: "object",
      properties: {
        periodDays: {
          type: "integer",
          description: "Необязательный фильтр за последние N дней (если не указан — за всё время)",
        },
      },
    },
  },
  {
    type: "function",
    name: "search_leads",
    description:
      "Поиск заказов/заявок в CRM по имени клиента, названию компании, номеру телефона, адресу, размерам или описанию. Возвращает список и общее число совпадений (totalMatching).",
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
        includeDeleted: {
          type: "boolean",
          description: "Включать ли удалённые (из корзины)",
        },
        limit: {
          type: "integer",
          description: "Максимум записей в списке (по умолчанию 10, не более 25)",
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
    name: "create_lead",
    description:
      "Создать новую заявку/заказ в CRM (например, если менеджер или замерщик надиктовал нового клиента).",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Имя клиента или название компании/магазина" },
        phone: { type: "string", description: "Номер телефона (если назван)" },
        address: { type: "string", description: "Адрес объекта/замера" },
        twoGisUrl: { type: "string", description: "Ссылка на 2GIS (https://go.2gis.com/... или https://2gis.kz/...)" },
        calcDetails: { type: "string", description: "Размеры, материалы, описание вывески" },
        offeredPrice: { type: "number", description: "Озвученная цена в тенге" },
        comment: { type: "string", description: "Дополнительные заметки" },
        source: { type: "string", description: "Источник (по умолчанию 'Telegram AI')" },
      },
      required: ["name"],
    },
  },
  {
    type: "function",
    name: "get_team_members",
    description:
      "Получить список сотрудников команды ADLight (UserProfile) с их ID и ролями, чтобы назначать ответственных на задачи и заказы.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
  {
    type: "function",
    name: "create_task",
    description:
      "Создать новый план или задачу в CRM (CrmTask) с чек-листом подзадач, привязкой к заказу, этапу производства, исполнителю и сроку.",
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
          description: "Ответственный партнёр (если Даниил или Елисей)",
        },
        assigneeId: {
          type: "string",
          description: "UUID сотрудника из UserProfile (через get_team_members)",
        },
        subtasks: {
          type: "array",
          items: { type: "string" },
          description: "Список шагов чек-листа внутри задачи (например: ['Раскрой ПВХ', 'Покраска борта', 'Сборка диодов'])",
        },
      },
      required: ["title"],
    },
  },
  {
    type: "function",
    name: "toggle_subtask",
    description: "Отметить пункт чек-листа внутри задачи цеха выполненным или невыполненным.",
    parameters: {
      type: "object",
      properties: {
        subtaskId: { type: "string", description: "UUID подзадачи (CrmSubtask.id)" },
        isCompleted: { type: "boolean", description: "true — выполнено, false — не выполнено" },
      },
      required: ["subtaskId", "isCompleted"],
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
        twoGisUrl: {
          type: "string",
          description: "Ссылка на 2GIS-карту / маршрут объекта (https://go.2gis.com/... или https://2gis.kz/...)",
        },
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
    name: "calculate_sign_estimate",
    description:
      "Выполнить точный просчёт вывески по скрипту сайта (цены из SupplierPrice + логистика Газель 8000/ч + автовышка 40000 за 2ч + 15000/ч). Выдаёт себестоимость материалов, цену ×2.5, цену ×3.0, рыночный расчёт по высоте буквы и среднюю цену. Если передан leadId — сразу сохраняет смету в карточку лида.",
    parameters: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          enum: [
            "standard_pvc",
            "aluminum_pro",
            "full_acrylic",
            "back_lit",
            "non_lit",
            "lightbox",
          ],
          description:
            "Преднастройка конструкции: standard_pvc (ПВХ борт + Arton + акрил 3мм + ПВХ 8мм + рельсы), aluminum_pro, full_acrylic, back_lit, non_lit, lightbox",
        },
        signType: {
          type: "string",
          enum: ["volume_letters", "lightbox"],
          description: "Тип конструкции",
        },
        letterType: {
          type: "string",
          enum: ["face-lit", "full-lit", "back-lit", "combo-lit", "non-lit", "stainless-steel"],
          description: "Вид букв (по умолчанию face-lit)",
        },
        lettersCount: { type: "integer", description: "Количество букв" },
        letterHeightCm: { type: "number", description: "Высота буквы в см" },
        signWidthCm: { type: "number", description: "Общая ширина вывески в см" },
        signHeightCm: { type: "number", description: "Высота вывески в см" },
        depthCm: { type: "number", description: "Высота/глубина борта в см (по умолчанию 6)" },
        faceMaterial: { type: "string", description: "Материал лица (например: Акрил 3мм)" },
        bodyMaterial: { type: "string", description: "Материал борта (например: ПВХ 3мм)" },
        backMaterial: { type: "string", description: "Материал задника (например: ПВХ 8мм)" },
        bodyColor: { type: "string", description: "Цвет борта / покраска (например: белый матовый Arton)" },
        mountType: {
          type: "string",
          enum: ["aluminum_profile", "metal_frame", "direct"],
          description: "Тип каркаса/крепления",
        },
        useGazelle: { type: "boolean", description: "Нужна ли Газель (false если на своей машине)" },
        gazelleHours: { type: "number", description: "Часов Газели (по умолчанию 1)" },
        aerialLiftHours: { type: "number", description: "Часов автовышки (0 если без вышки)" },
        leadId: { type: "string", description: "UUID заказа для сохранения сметы в CRM" },
        applyPriceToLead: { type: "boolean", description: "Записать ли рекомендуемую цену в offeredPrice заказа" },
      },
    },
  },
  {
    type: "function",
    name: "search_supplier_prices",
    description: "Найти актуальные закупочные цены материалов у поставщиков в базе CRM (SupplierPrice).",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Название материала (акрил, ПВХ, блок питания, светодиод...)" },
      },
      required: ["query"],
    },
  },
  {
    type: "function",
    name: "get_work_rates",
    description: "Получить тарифы производственных работ и монтажа из CRM (WorkOperation).",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Необязательный фильтр по названию работы" },
      },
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
  {
    type: "function",
    name: "get_portfolio_cases",
    description:
      "Получить кейсы портфолио с сайта ADLight (название, цена, срок, материалы, адрес, ссылки и фото). Можно искать по названию/материалу или запросить последние кейсы.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Необязательный поисковый запрос (например: PolBar, неон, Визит, LUNDA)",
        },
        category: {
          type: "string",
          description: "Необязательная категория (letters, lightbox, neon, roof, panel, interior, stands, window-branding)",
        },
        sendPhotos: {
          type: "boolean",
          description: "Если true — сразу отправить фото найденного кейса в текущий чат",
        },
        limit: {
          type: "integer",
          description: "Количество кейсов (по умолчанию 5, максимум 10)",
        },
      },
    },
  },
  {
    type: "function",
    name: "get_reviews",
    description:
      "Получить опубликованные отзывы клиентов (2GIS и др.) из базы данных сайта: автор, оценка, текст, дата, ссылка на отзыв и связанный кейс.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Необязательный поиск по имени автора или тексту отзыва",
        },
        minRating: {
          type: "integer",
          description: "Минимальная оценка (1-5)",
        },
        limit: {
          type: "integer",
          description: "Количество отзывов (по умолчанию 5, максимум 15)",
        },
      },
    },
  },
  {
    type: "function",
    name: "get_site_page_info",
    description:
      "Прочитать содержимое публичной страницы сайта adlight.kz (услуги, цены, дизайн-код, контакты, калькулятор и т.д.) для ответа на вопросы по сайту.",
    parameters: {
      type: "object",
      properties: {
        path: {
          type: "string",
          description: "Путь на сайте adlight.kz, например: '/', '/services', '/services/volume-letters', '/design-code', '/calculator', '/contacts', '/portfolio'",
        },
      },
      required: ["path"],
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
      case "get_leads_stats": {
        const periodDays =
          typeof args.periodDays === "number" && args.periodDays > 0
            ? args.periodDays
            : undefined;
        const createdAfter = periodDays
          ? new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000)
          : undefined;

        const [grouped, trashCount] = await Promise.all([
          prisma.lead.groupBy({
            by: ["status"],
            where: {
              deletedAt: null,
              ...(createdAfter ? { createdAt: { gte: createdAfter } } : {}),
            },
            _count: { _all: true },
          }),
          prisma.lead.count({
            where: {
              deletedAt: { not: null },
              ...(createdAfter ? { createdAt: { gte: createdAfter } } : {}),
            },
          }),
        ]);

        const byStatus: Record<string, number> = {
          NEW: 0,
          IN_PROGRESS: 0,
          ESTIMATE: 0,
          PROCESSED: 0,
          COMPLETED: 0,
          CANCELLED: 0,
          UNPROCESSED: 0,
        };
        let totalActiveNotDeleted = 0;

        for (const row of grouped) {
          byStatus[row.status] = row._count._all;
          totalActiveNotDeleted += row._count._all;
        }

        return {
          periodDays: periodDays ?? "all_time",
          totalWithoutTrash: totalActiveNotDeleted,
          inTrash: trashCount,
          totalIncludingTrash: totalActiveNotDeleted + trashCount,
          byStatus,
        };
      }

      case "search_leads": {
        const query = String(args.query || "").trim();
        const status = typeof args.status === "string" ? (args.status as LeadStatus) : undefined;
        const includeDeleted = Boolean(args.includeDeleted);
        const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 25);
        const cleanDigits = query.replace(/[^0-9]/g, "");

        const where = {
          ...(includeDeleted ? {} : { deletedAt: null }),
          ...(status ? { status } : {}),
          ...(query
            ? {
                OR: [
                  { name: { contains: query, mode: "insensitive" as const } },
                  { address: { contains: query, mode: "insensitive" as const } },
                  { calcDetails: { contains: query, mode: "insensitive" as const } },
                  { comment: { contains: query, mode: "insensitive" as const } },
                  ...(cleanDigits.length >= 4 ? [{ phone: { contains: cleanDigits } }] : []),
                ],
              }
            : {}),
        };

        const [totalMatching, leads] = await Promise.all([
          prisma.lead.count({ where }),
          prisma.lead.findMany({
            where,
            take: limit,
            orderBy: { updatedAt: "desc" },
            select: {
              id: true,
              name: true,
              phone: true,
              status: true,
              address: true,
              twoGisUrl: true,
              offeredPrice: true,
              revenue: true,
              deadline: true,
              appointmentDate: true,
              calcDetails: true,
              _count: { select: { files: true, tasks: true } },
            },
          }),
        ]);

        return {
          totalMatching,
          shownCount: leads.length,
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
            lead: { select: { id: true, name: true, address: true, twoGisUrl: true } },
            assigneeUser: { select: { id: true, name: true, role: true } },
            subtasks: {
              orderBy: { order: "asc" },
              select: { id: true, title: true, isCompleted: true },
            },
          },
        });

        return { count: tasks.length, tasks };
      }

      case "create_lead": {
        const name = String(args.name || "").trim();
        if (!name) return { error: "name обязателен" };

        const phone = typeof args.phone === "string" && args.phone.trim()
          ? args.phone.trim()
          : "Не указан";

        const lead = await prisma.lead.create({
          data: {
            name,
            phone,
            address: typeof args.address === "string" ? args.address : undefined,
            twoGisUrl: typeof args.twoGisUrl === "string" ? args.twoGisUrl : undefined,
            calcDetails: typeof args.calcDetails === "string" ? args.calcDetails : undefined,
            offeredPrice: typeof args.offeredPrice === "number" ? args.offeredPrice : undefined,
            comment: typeof args.comment === "string" ? args.comment : undefined,
            source: typeof args.source === "string" ? args.source : "Telegram AI",
          },
        });

        await prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            text: `Создана заявка через Telegram AI-ассистента`,
            author: ctx.authorName,
            type: "NOTE",
          },
        });

        revalidatePath("/admin/leads");
        return {
          created: true,
          lead,
          crmUrl: `https://crm.adlight.kz/leads/${lead.id}`,
        };
      }

      case "get_team_members": {
        const members = await prisma.userProfile.findMany({
          where: { isActive: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        });
        return { count: members.length, members };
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
        const assigneeId =
          typeof args.assigneeId === "string" ? args.assigneeId : undefined;
        const leadId = typeof args.leadId === "string" ? args.leadId : undefined;
        const dueDate = parseOptionalDate(
          typeof args.dueDate === "string" ? args.dueDate : undefined
        );
        const rawSubtasks = Array.isArray(args.subtasks)
          ? args.subtasks.map((s) => String(s).trim()).filter(Boolean)
          : [];

        const task = await prisma.crmTask.create({
          data: {
            title,
            description: typeof args.description === "string" ? args.description : undefined,
            stage,
            priority,
            dueDate,
            assignee,
            assigneeId,
            leadId,
            ...(rawSubtasks.length > 0
              ? {
                  subtasks: {
                    create: rawSubtasks.map((stTitle, idx) => ({
                      title: stTitle,
                      order: idx,
                    })),
                  },
                }
              : {}),
          },
          include: {
            subtasks: { select: { id: true, title: true, isCompleted: true } },
          },
        });

        if (leadId) {
          await prisma.leadActivity.create({
            data: {
              leadId,
              text: `Поставлена задача в цех: «${title}» (${stage})`,
              author: ctx.authorName,
              type: "NOTE",
            },
          });
        }

        revalidatePath("/admin/tasks");
        return { created: true, task };
      }

      case "toggle_subtask": {
        const subtaskId = String(args.subtaskId || "").trim();
        const isCompleted = Boolean(args.isCompleted);
        if (!subtaskId) return { error: "subtaskId обязателен" };

        const updated = await prisma.crmSubtask.update({
          where: { id: subtaskId },
          data: { isCompleted },
        });

        revalidatePath("/admin/tasks");
        return { updated: true, subtask: updated };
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

        revalidatePath("/admin/tasks");
        return { updated: true, task: updated };
      }

      case "update_lead_details": {
        const leadId = String(args.leadId || "").trim();
        if (!leadId) return { error: "leadId обязателен" };

        const data: Record<string, unknown> = {};
        if (typeof args.calcDetails === "string") data.calcDetails = args.calcDetails;
        if (typeof args.address === "string") data.address = args.address;
        if (typeof args.twoGisUrl === "string") data.twoGisUrl = args.twoGisUrl;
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
              twoGisUrl: true,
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

        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${leadId}`);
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

        revalidatePath(`/admin/leads/${leadId}`);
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

      case "calculate_sign_estimate": {
        const result = await calculateSignEstimate({
          preset:
            typeof args.preset === "string"
              ? (args.preset as SignEstimatePreset)
              : undefined,
          signType:
            args.signType === "lightbox" ? "lightbox" : "volume_letters",
          letterType:
            typeof args.letterType === "string"
              ? (args.letterType as SignLetterType)
              : undefined,
          lettersCount:
            typeof args.lettersCount === "number" ? args.lettersCount : undefined,
          letterHeightCm:
            typeof args.letterHeightCm === "number" ? args.letterHeightCm : undefined,
          signWidthCm:
            typeof args.signWidthCm === "number" ? args.signWidthCm : undefined,
          signHeightCm:
            typeof args.signHeightCm === "number" ? args.signHeightCm : undefined,
          depthCm: typeof args.depthCm === "number" ? args.depthCm : undefined,
          faceMaterial:
            typeof args.faceMaterial === "string" ? args.faceMaterial : undefined,
          bodyMaterial:
            typeof args.bodyMaterial === "string" ? args.bodyMaterial : undefined,
          backMaterial:
            typeof args.backMaterial === "string" ? args.backMaterial : undefined,
          bodyColor:
            typeof args.bodyColor === "string" ? args.bodyColor : undefined,
          mountType:
            args.mountType === "metal_frame" || args.mountType === "direct"
              ? args.mountType
              : "aluminum_profile",
          useGazelle:
            typeof args.useGazelle === "boolean" ? args.useGazelle : true,
          gazelleHours:
            typeof args.gazelleHours === "number" ? args.gazelleHours : undefined,
          aerialLiftHours:
            typeof args.aerialLiftHours === "number" ? args.aerialLiftHours : 0,
          leadId: typeof args.leadId === "string" ? args.leadId : undefined,
          applyPriceToLead: Boolean(args.applyPriceToLead),
          authorName: ctx.authorName,
        });
        return result as unknown as Record<string, unknown>;
      }

      case "search_supplier_prices": {
        const query = String(args.query || "").trim();
        const items = await prisma.supplierPrice.findMany({
          where: query
            ? {
                OR: [
                  { name: { contains: query, mode: "insensitive" } },
                  { category: { contains: query, mode: "insensitive" } },
                  { supplier: { contains: query, mode: "insensitive" } },
                ],
              }
            : undefined,
          take: 15,
          orderBy: [{ isFavorite: "desc" }, { price: "asc" }],
          select: { name: true, supplier: true, price: true, unit: true, category: true },
        });
        return { count: items.length, items };
      }

      case "get_work_rates": {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        const rates = await prisma.workOperation.findMany({
          where: query
            ? { name: { contains: query, mode: "insensitive" } }
            : undefined,
          take: 20,
          orderBy: { name: "asc" },
          select: { name: true, type: true, unit: true, defaultCost: true, defaultPrice: true },
        });
        return { count: rates.length, rates };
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

      case "get_portfolio_cases": {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        const category = typeof args.category === "string" ? args.category.trim() : "";
        const sendPhotos = Boolean(args.sendPhotos);
        const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);

        const cases = await prisma.portfolioItem.findMany({
          where: {
            status: PortfolioStatus.PUBLISHED,
            ...(category ? { categories: { has: category } } : {}),
            ...(query
              ? {
                  OR: [
                    { title: { contains: query, mode: "insensitive" } },
                    { slug: { contains: query, mode: "insensitive" } },
                    { description: { contains: query, mode: "insensitive" } },
                    { location: { contains: query, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          take: limit,
          orderBy: [{ date: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            title: true,
            slug: true,
            date: true,
            completionTime: true,
            priceLabel: true,
            priceExact: true,
            categories: true,
            description: true,
            location: true,
            techSpecs: true,
            coverImage: true,
            gallery: true,
          },
        });

        const photosSentForCases: string[] = [];
        if (sendPhotos && cases.length > 0) {
          for (const target of cases.slice(0, 3)) {
            const urls =
              target.gallery.length > 0
                ? target.gallery.slice(0, 4)
                : target.coverImage
                  ? [target.coverImage]
                  : [];
            if (urls.length > 0) {
              const sent = await sendTelegramMediaGroup(
                ctx.botToken,
                ctx.chatId,
                urls,
                `📸 Фото кейса <b>${target.title}</b>${target.priceLabel ? ` — ${target.priceLabel}` : ""}`,
                { threadId: ctx.threadId }
              );
              if (sent) photosSentForCases.push(target.title);
            }
          }
        }

        return {
          count: cases.length,
          photosSentForCases,
          cases: cases.map((c) => ({
            id: c.id,
            title: c.title,
            slug: c.slug,
            date: c.date,
            completionTime: c.completionTime,
            priceLabel: c.priceLabel,
            priceExact: c.priceExact,
            categories: c.categories,
            description: c.description,
            location: c.location,
            techSpecs: c.techSpecs,
            photosCount: c.gallery.length,
            url: `https://adlight.kz/portfolio/${c.slug}`,
          })),
        };
      }

      case "get_reviews": {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        const minRating = typeof args.minRating === "number" ? args.minRating : undefined;
        const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 15);

        const reviews = await prisma.review.findMany({
          where: {
            isPublished: true,
            ...(minRating ? { rating: { gte: minRating } } : {}),
            ...(query
              ? {
                  OR: [
                    { authorName: { contains: query, mode: "insensitive" } },
                    { authorRole: { contains: query, mode: "insensitive" } },
                    { text: { contains: query, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          take: limit,
          orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            authorName: true,
            authorRole: true,
            rating: true,
            text: true,
            publishedAt: true,
            source: true,
            sourceUrl: true,
            portfolioItem: {
              select: { title: true, slug: true },
            },
          },
        });

        return {
          count: reviews.length,
          reviews: reviews.map((r) => ({
            ...r,
            caseUrl: r.portfolioItem?.slug
              ? `https://adlight.kz/portfolio/${r.portfolioItem.slug}`
              : null,
          })),
        };
      }

      case "get_site_page_info": {
        const rawPath = String(args.path || "/").trim();
        const normalizedPath = rawPath.startsWith("http")
          ? new URL(rawPath).pathname
          : rawPath.startsWith("/")
            ? rawPath
            : `/${rawPath}`;

        const targetUrl = `https://adlight.kz${normalizedPath}`;
        const res = await fetch(targetUrl, {
          headers: { "User-Agent": "ADLight-CRM-Bot/1.0" },
        });
        if (!res.ok) {
          return { error: `Страница ${targetUrl} вернула HTTP ${res.status}` };
        }

        const html = await res.text();
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const descMatch = html.match(
          /<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i
        );
        const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        const bodySource = mainMatch ? mainMatch[1] : html;

        const cleanText = bodySource
          .replace(/<script[\s\S]*?<\/script>/gi, " ")
          .replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, "&")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 3500);

        return {
          url: targetUrl,
          title: titleMatch ? titleMatch[1].trim() : "",
          description: descMatch ? descMatch[1].trim() : "",
          content: cleanText,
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
