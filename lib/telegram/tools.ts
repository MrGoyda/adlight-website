import { revalidatePath } from "next/cache";
import {
  FileCategory,
  LeadStatus,
  PartnerName,
  PortfolioStatus,
  ProjectStatus,
  TaskPriority,
  TaskStage,
  TaskStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ensureProjectForLead } from "@/lib/projects/ensureProjectForLead";
import {
  calculateSignEstimate,
  type SignEstimatePreset,
  type SignLetterType,
} from "@/lib/estimates/calculateSignEstimate";
import { sendTelegramMediaGroup } from "./api";
import { getRecentPhotos, isFinanceAllowedContext } from "./context";
import { normalizePhone } from "@/lib/phoneUtils";

export interface ToolContext {
  botToken: string;
  chatId: string | number;
  chatType?: string;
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
        constructionQuery: {
          type: "string",
          description:
            "Необязательный фильтр по названию конструкции из заказа (например: 'HOTEL горизонтальная' или 'ресепшен'). Если указан — отправляет эскизы, привязанные именно к этой конструкции.",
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
            "SUPPLY",
            "DESIGN",
            "MEASUREMENT",
            "PRODUCTION",
            "INSTALLATION",
            "REPAIR",
            "ASSEMBLY",
            "HANDOVER",
            "GENERAL",
          ],
          description: "Этап производства (Закуп, Дизайн, Замер, Производство, Монтаж, Ремонт)",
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
        projectId: {
          type: "string",
          description: "Фильтр по конкретному проекту",
        },
        query: {
          type: "string",
          description: "Поиск по названию задачи, описанию, проекту или клиенту",
        },
        offset: {
          type: "integer",
          description: "Смещение для пагинации (по умолчанию 0)",
        },
        limit: {
          type: "integer",
          description: "Количество задач (по умолчанию 15, максимум 50)",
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
        projectId: {
          type: "string",
          description: "UUID проекта (если задача по конкретному проекту)",
        },
        stage: {
          type: "string",
          enum: [
            "SUPPLY",
            "DESIGN",
            "MEASUREMENT",
            "PRODUCTION",
            "INSTALLATION",
            "REPAIR",
            "ASSEMBLY",
            "HANDOVER",
            "GENERAL",
          ],
          description: "Этап: SUPPLY (закуп), DESIGN (дизайн), MEASUREMENT (замер), PRODUCTION (производство), INSTALLATION (монтаж), REPAIR (ремонт), GENERAL (общие)",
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
    name: "add_task_comment",
    description:
      "Добавить комментарий к задаче цеха (синхронизируется с проектом и заявкой).",
    parameters: {
      type: "object",
      properties: {
        taskId: { type: "string", description: "UUID задачи (CrmTask.id)" },
        text: { type: "string", description: "Текст комментария" },
      },
      required: ["taskId", "text"],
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
    name: "upsert_lead_construction",
    description:
      "Добавить или обновить конкретную конструкцию (вывеску) внутри заказа: название, размеры (мм), материалы (лицо, борт, задник, подсветка/каркас), инструкцию для производства (productionNotes), инструкцию для закупщиков (supplyNotes), монтаж и привязанные эскизы.",
    parameters: {
      type: "object",
      properties: {
        leadId: { type: "string", description: "UUID заказа" },
        constructionId: {
          type: "string",
          description: "ID существующей конструкции (если известен из get_lead_details)",
        },
        title: {
          type: "string",
          description: "Название конструкции (например: 'HOTEL горизонтальная' или 'Вывеска на ресепшен')",
        },
        signType: {
          type: "string",
          description: "Код типа вывески (например: 'volumetric-face', 'lightbox', 'neon')",
        },
        lengthMm: { type: "number", description: "Длина конструкции в мм" },
        heightMm: { type: "number", description: "Высота конструкции в мм" },
        letterHeightMm: { type: "number", description: "Высота букв в мм" },
        depthMm: { type: "number", description: "Глубина / ширина борта в мм" },
        faceMaterial: { type: "string", description: "Материал лицевой части (напр. Акрил 3мм молочный)" },
        bodyMaterial: { type: "string", description: "Материал борта/корпуса (напр. ПВХ 3мм 0.60, краска Arton)" },
        backMaterial: { type: "string", description: "Материал задней стенки (напр. ПВХ 8мм / АКП 4мм)" },
        lightAndFrame: { type: "string", description: "Подсветка и каркас (напр. диоды 6500K, рама в цвет фасада)" },
        productionNotes: {
          type: "string",
          description: "Чёткая пошаговая инструкция для производства / цеха",
        },
        supplyNotes: {
          type: "string",
          description: "Чёткий список и инструкция для закупщиков (что и сколько закупить)",
        },
        mountingHeight: { type: "string", description: "Высота монтажа" },
        facadeType: { type: "string", description: "Материал фасада/стены" },
        powerSupply: { type: "string", description: "Подключение 220V" },
        approvalStatus: { type: "string", description: "Статус согласования" },
        nightMountingOnly: { type: "boolean", description: "Только ночной монтаж" },
        comment: { type: "string", description: "Общее примечание по конструкции" },
        sketchFileIds: {
          type: "array",
          items: { type: "string" },
          description: "Массив ID файлов (из get_lead_details -> files), привязанных к этой конструкции",
        },
      },
      required: ["leadId", "title"],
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
    name: "get_recent_clicks",
    description:
      "Получить список входящих кликов с сайта (WhatsApp / Телефон) из реестра кликов (LeadClick) или найти конкретный клик по коду (например AD-8492 или 8492).",
    parameters: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Необязательный код клика (например 'AD-8492' или '8492')",
        },
        status: {
          type: "string",
          enum: ["PENDING", "MATCHED", "DISCARDED"],
          description: "Фильтр по статусу (если не указан и нет code — возвращает нераспределенные PENDING)",
        },
        limit: {
          type: "integer",
          description: "Максимум записей (по умолчанию 10, не более 25)",
        },
      },
    },
  },
  {
    type: "function",
    name: "match_click_to_lead",
    description:
      "Сопоставить клик с сайта по его коду (например AD-8492 или 8492) с номером телефона клиента: создать новую заявку в CRM (с привязкой UTM-меток, Client ID и источника клика) или привязать клик к существующей заявке (если передан leadId), и отметить клик в реестре как MATCHED.",
    parameters: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Код клика из реестра (например 'AD-8492' или '8492')",
        },
        phone: {
          type: "string",
          description: "Номер телефона клиента (обязателен при создании новой заявки)",
        },
        name: {
          type: "string",
          description: "Имя клиента или название компании (если неизвестно — можно не передавать)",
        },
        leadId: {
          type: "string",
          description: "UUID существующей заявки (Lead.id), если нужно привязать клик к уже созданному заказу",
        },
        message: {
          type: "string",
          description: "Сообщение или первичный запрос клиента",
        },
        calcDetails: {
          type: "string",
          description: "Размеры, материалы или описание вывески",
        },
        address: {
          type: "string",
          description: "Адрес объекта",
        },
        offeredPrice: {
          type: "number",
          description: "Озвученная цена в тенге (если есть)",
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
          description: "Статус новой заявки (по умолчанию NEW)",
        },
      },
      required: ["code"],
    },
  },
  {
    type: "function",
    name: "search_projects",
    description:
      "Поиск проектов в CRM по названию, адресу, заметкам, компании или имени/телефону клиента.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Поисковый запрос (название проекта, компания, клиент, адрес)",
        },
        status: {
          type: "string",
          enum: ["PLANNING", "IN_PROGRESS", "COMPLETED", "ON_HOLD"],
          description: "Необязательный фильтр по статусу проекта",
        },
        limit: {
          type: "integer",
          description: "Максимум записей (по умолчанию 10, макс 25)",
        },
      },
    },
  },
  {
    type: "function",
    name: "get_project_details",
    description:
      "Получить всю информацию по проекту: паспорт (адрес, 2GIS, дедлайн, заметки/ТЗ), задачи/тудулист с подзадачами, ленту комментариев, связанные заявки и полный список файлов/чертежей.",
    parameters: {
      type: "object",
      properties: {
        projectId: {
          type: "string",
          description: "UUID проекта (Project.id)",
        },
      },
      required: ["projectId"],
    },
  },
  {
    type: "function",
    name: "create_project_from_lead",
    description:
      "Создать Проект на основе существующей заявки (лида) и автоматически перенести в него файлы и задачи лида.",
    parameters: {
      type: "object",
      properties: {
        leadId: {
          type: "string",
          description: "UUID заявки (Lead.id)",
        },
        title: {
          type: "string",
          description: "Необязательное название проекта",
        },
      },
      required: ["leadId"],
    },
  },
  {
    type: "function",
    name: "update_project_details",
    description:
      "Обновить данные проекта: название, статус, адрес, ссылку 2GIS, дедлайн, бюджет, или дополнить/заменить заметки (паспорт проекта).",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "UUID проекта" },
        title: { type: "string", description: "Новое название проекта" },
        status: {
          type: "string",
          enum: ["PLANNING", "IN_PROGRESS", "COMPLETED", "ON_HOLD"],
        },
        address: { type: "string", description: "Адрес объекта" },
        twoGisUrl: { type: "string", description: "Ссылка на 2GIS" },
        deadline: { type: "string", description: "Дедлайн в формате ISO YYYY-MM-DD" },
        budget: { type: "number", description: "Бюджет в тенге" },
        notes: { type: "string", description: "Полная замена заметок проекта" },
        appendNotes: {
          type: "string",
          description: "Текст, который нужно ДОПИСАТЬ к существующим заметкам проекта (не стирая старые)",
        },
      },
      required: ["projectId"],
    },
  },
  {
    type: "function",
    name: "add_project_comment",
    description:
      "Быстро добавить комментарий, итог звонка или заметку в ленту проекта (не стирая прошлую историю).",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "UUID проекта" },
        text: { type: "string", description: "Текст комментария" },
        type: {
          type: "string",
          enum: ["NOTE", "CALL", "MEETING"],
          description: "Тип записи (по умолчанию NOTE)",
        },
      },
      required: ["projectId", "text"],
    },
  },
  {
    type: "function",
    name: "send_project_files",
    description:
      "Вытащить файлы проекта (и привязанных к нему заявок): картинки/эскизы/замеры отправляет прямо в чат Telegram, а для PDF/документов возвращает прямые ссылки для скачивания.",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "UUID проекта" },
        category: {
          type: "string",
          enum: ["MEASUREMENT", "SKETCH", "CONTRACT", "INVOICE", "OTHER"],
          description: "Необязательный фильтр по категории файлов",
        },
        query: {
          type: "string",
          description: "Необязательный поиск по названию файла",
        },
      },
      required: ["projectId"],
    },
  },
  {
    type: "function",
    name: "attach_recent_photo_to_project",
    description:
      "Прикрепить недавно отправленное в чат фото (или эскиз/документ) напрямую в хранилище файлов проекта.",
    parameters: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "UUID проекта" },
        category: {
          type: "string",
          enum: ["MEASUREMENT", "SKETCH", "CONTRACT", "INVOICE", "OTHER"],
          description: "Категория файла (по умолчанию MEASUREMENT)",
        },
        caption: { type: "string", description: "Название или подпись для файла" },
      },
      required: ["projectId"],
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

function normalizeClickCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, "");
  const digitsOnly = cleaned.replace(/^AD-?/, "");
  if (/^\d{3,6}$/.test(digitsOnly)) {
    return `AD-${digitsOnly}`;
  }
  return cleaned;
}

export async function executeCrmTool(
  name: string,
  args: Record<string, unknown>,
  ctx: ToolContext
): Promise<Record<string, unknown>> {
  const canSeeFinance = isFinanceAllowedContext({
    chatType: ctx.chatType,
    threadId: ctx.threadId,
    userId: ctx.userId,
  });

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
          financeHidden: !canSeeFinance,
          leads: leads.map((l) => {
            if (!canSeeFinance) {
              return {
                id: l.id,
                name: l.name,
                phone: l.phone,
                status: l.status,
                address: l.address,
                twoGisUrl: l.twoGisUrl,
                deadline: l.deadline,
                appointmentDate: l.appointmentDate,
                _count: l._count,
                crmUrl: `https://crm.adlight.kz/leads/${l.id}`,
              };
            }
            return {
              ...l,
              crmUrl: `https://crm.adlight.kz/leads/${l.id}`,
            };
          }),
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

        let parsedCalc: Record<string, unknown> = {};
        if (lead.calcDetails) {
          try {
            const tmp = JSON.parse(lead.calcDetails);
            if (tmp && typeof tmp === "object") parsedCalc = tmp as Record<string, unknown>;
          } catch {
            // raw string calcDetails
          }
        }
        const techSpecObj =
          parsedCalc.techSpec && typeof parsedCalc.techSpec === "object"
            ? (parsedCalc.techSpec as Record<string, unknown>)
            : {};
        const rawItems = Array.isArray(techSpecObj.items)
          ? (techSpecObj.items as Array<Record<string, unknown>>)
          : [];
        const fileMap = new Map(lead.files.map((f) => [f.id, f]));
        const constructions = rawItems.map((item) => {
          const sketchIds = Array.isArray(item.sketchFileIds)
            ? item.sketchFileIds.map((id) => String(id))
            : [];
          return {
            ...item,
            sketches: sketchIds
              .map((id) => fileMap.get(id))
              .filter((f): f is NonNullable<typeof f> => Boolean(f))
              .map((f) => ({ id: f.id, name: f.name, url: f.url })),
          };
        });

        if (!canSeeFinance) {
          const {
            offeredPrice: _op,
            prepayment: _pp,
            isPrepaymentPaid: _ipp,
            isBalancePaid: _ibp,
            revenue: _rev,
            estimate: _est,
            calcDetails: _cd,
            ...safeLead
          } = lead;
          void _op;
          void _pp;
          void _ipp;
          void _ibp;
          void _rev;
          void _est;
          void _cd;
          return {
            ...safeLead,
            checklist: parsedCalc.checklist || undefined,
            constructions,
            financeHidden: true,
            crmUrl: `https://crm.adlight.kz/leads/${lead.id}`,
          };
        }

        return {
          ...lead,
          constructions,
          crmUrl: `https://crm.adlight.kz/leads/${lead.id}`,
        };
      }

      case "send_lead_photos": {
        const leadId = String(args.leadId || "").trim();
        const category =
          typeof args.category === "string" ? (args.category as FileCategory) : undefined;
        const constructionQuery =
          typeof args.constructionQuery === "string"
            ? args.constructionQuery.trim().toLowerCase()
            : "";

        const lead = await prisma.lead.findUnique({
          where: { id: leadId },
          select: {
            name: true,
            calcDetails: true,
            files: {
              where: {
                mimeType: { startsWith: "image/" },
                ...(category ? { category } : {}),
              },
              orderBy: { createdAt: "desc" },
              take: 25,
              select: { id: true, url: true, name: true, category: true },
            },
          },
        });

        if (!lead) return { error: "Заказ не найден" };
        if (lead.files.length === 0) {
          return { sent: 0, message: "У этого заказа нет сохранённых фотографий" };
        }

        let filesToSend = lead.files;
        let matchedConstructionTitle = "";

        if (constructionQuery) {
          let linkedIds: string[] = [];
          if (lead.calcDetails) {
            try {
              const parsed = JSON.parse(lead.calcDetails) as {
                techSpec?: { items?: Array<Record<string, unknown>> };
              };
              const items = Array.isArray(parsed?.techSpec?.items) ? parsed.techSpec.items : [];
              const matched = items.find((it) => {
                const t = String(it.title || "").toLowerCase();
                const st = String(it.signType || "").toLowerCase();
                return t.includes(constructionQuery) || st.includes(constructionQuery);
              });
              if (matched) {
                matchedConstructionTitle = String(matched.title || "");
                if (Array.isArray(matched.sketchFileIds)) {
                  linkedIds = matched.sketchFileIds.map((id) => String(id));
                }
              }
            } catch {
              // ignore non-JSON calcDetails
            }
          }

          if (linkedIds.length > 0) {
            const linkedFiles = lead.files.filter((f) => linkedIds.includes(f.id));
            if (linkedFiles.length > 0) {
              filesToSend = linkedFiles;
            }
          } else {
            const nameMatched = lead.files.filter((f) =>
              f.name.toLowerCase().includes(constructionQuery)
            );
            if (nameMatched.length > 0) {
              filesToSend = nameMatched;
            }
          }
        }

        filesToSend = filesToSend.slice(0, 10);
        const urls = filesToSend.map((f) => f.url);
        const captionSuffix = matchedConstructionTitle
          ? ` — <i>${matchedConstructionTitle}</i>`
          : "";
        const sent = await sendTelegramMediaGroup(
          ctx.botToken,
          ctx.chatId,
          urls,
          `📸 Фото по заказу <b>${lead.name}</b>${captionSuffix} (${urls.length} шт.)`,
          { threadId: ctx.threadId }
        );

        return {
          sent: sent ? urls.length : 0,
          matchedConstruction: matchedConstructionTitle || undefined,
          files: filesToSend.map((f) => ({ name: f.name, category: f.category })),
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
        const projectId = typeof args.projectId === "string" ? args.projectId : undefined;
        const query = typeof args.query === "string" ? args.query.trim() : "";
        const offset = Math.max(Number(args.offset) || 0, 0);
        const limit = Math.min(Math.max(Number(args.limit) || 15, 1), 50);

        const where: Record<string, unknown> = {
          ...(status ? { status } : { status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] } }),
          ...(stage ? { stage } : {}),
          ...(assignee ? { assignee } : {}),
          ...(leadId ? { leadId } : {}),
          ...(projectId ? { projectId } : {}),
          ...(query
            ? {
                OR: [
                  { title: { contains: query, mode: "insensitive" } },
                  { description: { contains: query, mode: "insensitive" } },
                  { project: { title: { contains: query, mode: "insensitive" } } },
                  { lead: { name: { contains: query, mode: "insensitive" } } },
                ],
              }
            : {}),
        };

        const [totalMatching, tasks] = await Promise.all([
          prisma.crmTask.count({ where }),
          prisma.crmTask.findMany({
            where,
            skip: offset,
            take: limit,
            orderBy: [{ priority: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
            include: {
              lead: { select: { id: true, name: true, address: true, twoGisUrl: true } },
              project: { select: { id: true, title: true } },
              assigneeUser: { select: { id: true, name: true, role: true } },
              subtasks: {
                orderBy: { order: "asc" },
                select: { id: true, title: true, isCompleted: true },
              },
            },
          }),
        ]);

        return {
          count: tasks.length,
          totalMatching,
          offset,
          hasMore: offset + tasks.length < totalMatching,
          tasks: tasks.map((t) => ({
            ...t,
            crmUrl: `https://crm.adlight.kz/tasks?task=${t.id}`,
          })),
        };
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
        let projectId = typeof args.projectId === "string" ? args.projectId : undefined;
        if (!projectId && leadId) {
          const leadRef = await prisma.lead.findUnique({
            where: { id: leadId },
            select: { projectId: true },
          });
          if (leadRef?.projectId) projectId = leadRef.projectId;
        }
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
            projectId,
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

        if (leadId || projectId) {
          await prisma.leadActivity.create({
            data: {
              ...(leadId ? { leadId } : {}),
              ...(projectId ? { projectId } : {}),
              text: `Поставлена задача в цех: «${title}» (${stage})`,
              author: ctx.authorName,
              type: "NOTE",
            },
          });
        }

        revalidatePath("/admin/tasks");
        if (projectId) revalidatePath(`/admin/projects/${projectId}`);
        return {
          created: true,
          task,
          crmUrl: `https://crm.adlight.kz/tasks?task=${task.id}`,
        };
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

      case "add_task_comment": {
        const taskId = String(args.taskId || "").trim();
        const text = String(args.text || "").trim();
        if (!taskId || !text) return { error: "taskId и text обязательны" };

        const task = await prisma.crmTask.findUnique({
          where: { id: taskId },
          select: { id: true, projectId: true, leadId: true },
        });
        if (!task) return { error: "Задача не найдена" };

        const activity = await prisma.leadActivity.create({
          data: {
            taskId: task.id,
            projectId: task.projectId,
            leadId: task.leadId,
            text,
            author: ctx.authorName,
            type: "NOTE",
          },
        });

        revalidatePath("/admin/tasks");
        if (task.projectId) revalidatePath(`/admin/projects/${task.projectId}`);
        if (task.leadId) revalidatePath(`/admin/leads/${task.leadId}`);
        return { added: true, activityId: activity.id };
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

      case "upsert_lead_construction": {
        const leadId = String(args.leadId || "").trim();
        const title = String(args.title || "").trim();
        if (!leadId || !title) {
          return { error: "leadId и title обязательны" };
        }

        const lead = await prisma.lead.findUnique({
          where: { id: leadId },
          select: { id: true, name: true, calcDetails: true },
        });
        if (!lead) return { error: "Заказ не найден" };

        let parsedCalc: Record<string, unknown> = {};
        if (lead.calcDetails) {
          try {
            const tmp = JSON.parse(lead.calcDetails);
            if (tmp && typeof tmp === "object") {
              parsedCalc = tmp as Record<string, unknown>;
            }
          } catch {
            parsedCalc = { rawCalcDetails: lead.calcDetails };
          }
        }

        const techSpecObj =
          parsedCalc.techSpec && typeof parsedCalc.techSpec === "object"
            ? ({ ...(parsedCalc.techSpec as Record<string, unknown>) })
            : {};
        const currentItems = Array.isArray(techSpecObj.items)
          ? [...(techSpecObj.items as Array<Record<string, unknown>>)]
          : [];

        const constructionId =
          typeof args.constructionId === "string" ? args.constructionId.trim() : "";
        const targetIndex = currentItems.findIndex((it) => {
          if (constructionId && String(it.id || "") === constructionId) return true;
          return String(it.title || "").trim().toLowerCase() === title.toLowerCase();
        });

        const patch: Record<string, unknown> = { title };
        const stringFields = [
          "signType",
          "faceMaterial",
          "bodyMaterial",
          "backMaterial",
          "lightAndFrame",
          "productionNotes",
          "supplyNotes",
          "mountingHeight",
          "facadeType",
          "powerSupply",
          "approvalStatus",
          "comment",
        ] as const;
        for (const f of stringFields) {
          if (typeof args[f] === "string") patch[f] = args[f];
        }
        const numberFields = ["lengthMm", "heightMm", "letterHeightMm", "depthMm"] as const;
        for (const f of numberFields) {
          if (typeof args[f] === "number" && Number.isFinite(args[f])) patch[f] = args[f];
        }
        if (typeof args.nightMountingOnly === "boolean") {
          patch.nightMountingOnly = args.nightMountingOnly;
        }
        if (Array.isArray(args.sketchFileIds)) {
          patch.sketchFileIds = args.sketchFileIds.map((id) => String(id));
        }

        let actionType: "updated" | "created" = "created";
        let savedItem: Record<string, unknown>;
        if (targetIndex >= 0) {
          actionType = "updated";
          savedItem = { ...currentItems[targetIndex], ...patch };
          currentItems[targetIndex] = savedItem;
        } else {
          savedItem = {
            id: constructionId || `item-${Date.now()}`,
            ...patch,
          };
          currentItems.push(savedItem);
        }

        techSpecObj.items = currentItems;
        parsedCalc.techSpec = techSpecObj;

        await prisma.$transaction([
          prisma.lead.update({
            where: { id: leadId },
            data: { calcDetails: JSON.stringify(parsedCalc) },
          }),
          prisma.leadActivity.create({
            data: {
              leadId,
              text: `${actionType === "updated" ? "Обновлена" : "Добавлена"} конструкция «${title}» через Telegram AI`,
              author: ctx.authorName,
              type: "SYSTEM",
            },
          }),
        ]);

        return {
          status: actionType,
          leadId,
          leadName: lead.name,
          construction: savedItem,
          totalConstructions: currentItems.length,
          crmUrl: `https://crm.adlight.kz/leads/${leadId}`,
        };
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

        let ensuredProjectId: string | undefined;
        if (data.status === LeadStatus.PROCESSED) {
          try {
            const proj = await ensureProjectForLead(leadId, { author: ctx.authorName });
            ensuredProjectId = proj.projectId;
            revalidatePath("/admin/projects");
          } catch (projErr) {
            console.error("[Telegram] Auto project creation error:", projErr);
          }
        }

        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${leadId}`);
        return {
          updated: true,
          lead: updated,
          ...(ensuredProjectId ? { projectId: ensuredProjectId, projectUrl: `https://crm.adlight.kz/projects/${ensuredProjectId}` } : {}),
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
        if (!canSeeFinance) {
          return {
            restricted: true,
            error:
              "Расчёт стоимости и финансовая информация скрыты в этой ветке. Используйте коммерческую ветку или личный чат.",
          };
        }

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
        if (!canSeeFinance) {
          return {
            restricted: true,
            error:
              "Доступ к финансовым показателям скрыт в этой ветке. Используйте коммерческую ветку (Финансы/Продажи) или личный чат.",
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

      case "get_recent_clicks": {
        const rawCode = typeof args.code === "string" ? args.code.trim() : "";
        const statusArg = typeof args.status === "string" ? args.status : undefined;
        const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 25);

        const where: Record<string, unknown> = {};
        if (rawCode) {
          const normalizedCode = normalizeClickCode(rawCode);
          where.OR = [
            { code: { equals: normalizedCode, mode: "insensitive" } },
            { code: { equals: rawCode, mode: "insensitive" } },
          ];
        } else if (statusArg) {
          where.status = statusArg;
        } else {
          where.status = "PENDING";
        }

        const clicks = await prisma.leadClick.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: limit,
          select: {
            id: true,
            createdAt: true,
            code: true,
            type: true,
            status: true,
            pageUrl: true,
            landingPage: true,
            utmSource: true,
            utmMedium: true,
            utmCampaign: true,
            deviceType: true,
            browser: true,
            os: true,
            timeOnSiteSeconds: true,
            matchedLeadId: true,
          },
        });

        return { count: clicks.length, clicks };
      }

      case "match_click_to_lead": {
        const rawCode = String(args.code || "").trim();
        if (!rawCode) return { error: "code обязателен" };

        const normalizedCode = normalizeClickCode(rawCode);
        const click = await prisma.leadClick.findFirst({
          where: {
            OR: [
              { code: { equals: normalizedCode, mode: "insensitive" } },
              { code: { equals: rawCode, mode: "insensitive" } },
            ],
          },
        });

        if (!click) {
          return { error: `Клик с кодом ${normalizedCode} не найден в реестре кликов.` };
        }

        const targetLeadId = typeof args.leadId === "string" ? args.leadId.trim() : "";

        if (click.status === "MATCHED" && click.matchedLeadId && click.matchedLeadId !== targetLeadId) {
          return {
            error: `Клик ${click.code} уже привязан к сделке (ID: ${click.matchedLeadId}).`,
            existingLeadId: click.matchedLeadId,
            crmUrl: `https://crm.adlight.kz/leads/${click.matchedLeadId}`,
          };
        }

        let lead;
        let createdNewLead = false;

        if (targetLeadId) {
          const existingLead = await prisma.lead.findFirst({
            where: { id: targetLeadId, deletedAt: null },
          });
          if (!existingLead) {
            return { error: `Заявка с ID ${targetLeadId} не найдена.` };
          }

          const rawPhone = typeof args.phone === "string" ? args.phone.trim() : "";
          const cleanPhone = rawPhone ? normalizePhone(rawPhone) : undefined;

          lead = await prisma.lead.update({
            where: { id: existingLead.id },
            data: {
              phone:
                cleanPhone && (!existingLead.phone || existingLead.phone === "Не указан")
                  ? cleanPhone
                  : undefined,
              utmSource: click.utmSource || existingLead.utmSource || undefined,
              utmMedium: click.utmMedium || existingLead.utmMedium || undefined,
              utmCampaign: click.utmCampaign || existingLead.utmCampaign || undefined,
              utmContent: click.utmContent || existingLead.utmContent || undefined,
              utmTerm: click.utmTerm || existingLead.utmTerm || undefined,
              yandexClientId: click.yandexClientId || existingLead.yandexClientId || undefined,
              googleClientId: click.googleClientId || existingLead.googleClientId || undefined,
              fbBrowserId: click.fbBrowserId || existingLead.fbBrowserId || undefined,
              calcDetails: typeof args.calcDetails === "string" ? args.calcDetails : undefined,
              address: typeof args.address === "string" ? args.address : undefined,
              offeredPrice: typeof args.offeredPrice === "number" ? args.offeredPrice : undefined,
              comment: typeof args.comment === "string" ? args.comment : undefined,
            },
          });
        } else {
          const rawPhone = typeof args.phone === "string" ? args.phone.trim() : "";
          if (!rawPhone) {
            return {
              error:
                "Укажите номер телефона клиента (phone) для создания новой заявки или leadId существующей заявки.",
            };
          }

          const cleanPhone = normalizePhone(rawPhone);
          const isWhatsapp = click.type.toUpperCase().includes("WHATSAPP");
          const leadName =
            typeof args.name === "string" && args.name.trim()
              ? args.name.trim()
              : isWhatsapp
                ? `Клиент WhatsApp (${click.code})`
                : `Клиент (${click.code})`;

          let clientId: string | null = null;
          try {
            const existingClient = await prisma.client.findFirst({
              where: {
                OR: [{ phone: cleanPhone }, { phone: rawPhone }],
              },
            });
            if (existingClient) {
              clientId = existingClient.id;
            } else {
              const newClient = await prisma.client.create({
                data: {
                  name: leadName,
                  phone: cleanPhone,
                  notes: `Создан из клика ${click.code} (${click.type}) через Telegram AI`,
                },
              });
              clientId = newClient.id;
            }
          } catch (clientErr) {
            console.error("[Telegram] Client auto-link error in match_click_to_lead:", clientErr);
          }

          const messageParts: string[] = [];
          if (typeof args.message === "string" && args.message.trim()) {
            messageParts.push(args.message.trim());
          }
          if (click.pageUrl) {
            messageParts.push(`Страница входа: ${click.pageUrl}`);
          }

          const requestedStatus =
            typeof args.status === "string" &&
            Object.values(LeadStatus).includes(args.status as LeadStatus)
              ? (args.status as LeadStatus)
              : LeadStatus.NEW;

          lead = await prisma.lead.create({
            data: {
              name: leadName,
              phone: cleanPhone,
              status: requestedStatus,
              source: `Клик ${click.code} (${click.type})`,
              message: messageParts.length > 0 ? messageParts.join("\n") : null,
              calcDetails: typeof args.calcDetails === "string" ? args.calcDetails : undefined,
              address: typeof args.address === "string" ? args.address : undefined,
              offeredPrice: typeof args.offeredPrice === "number" ? args.offeredPrice : undefined,
              comment: typeof args.comment === "string" ? args.comment : undefined,
              utmSource: click.utmSource || undefined,
              utmMedium: click.utmMedium || undefined,
              utmCampaign: click.utmCampaign || undefined,
              utmContent: click.utmContent || undefined,
              utmTerm: click.utmTerm || undefined,
              yandexClientId: click.yandexClientId || undefined,
              googleClientId: click.googleClientId || undefined,
              fbBrowserId: click.fbBrowserId || undefined,
              clientId,
            },
          });
          createdNewLead = true;
        }

        await prisma.leadClick.update({
          where: { id: click.id },
          data: {
            status: "MATCHED",
            matchedLeadId: lead.id,
          },
        });

        const activityDetails = [
          `Клик [Код: ${click.code}, ${click.type.toUpperCase()}] сопоставлен и зафиксирован через Telegram AI.`,
          click.utmSource ? `Источник: ${click.utmSource}` : null,
          click.utmCampaign ? `Кампания: ${click.utmCampaign}` : null,
          click.pageUrl ? `Страница: ${click.pageUrl}` : null,
        ]
          .filter(Boolean)
          .join(" ");

        await prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            text: activityDetails,
            author: ctx.authorName,
            type: "NOTE",
          },
        });

        revalidatePath("/admin/leads");
        revalidatePath("/admin/clicks");

        return {
          matched: true,
          createdNewLead,
          click: {
            id: click.id,
            code: click.code,
            type: click.type,
            pageUrl: click.pageUrl,
            utmSource: click.utmSource,
            utmCampaign: click.utmCampaign,
            deviceType: click.deviceType,
          },
          lead: {
            id: lead.id,
            name: lead.name,
            phone: lead.phone,
            status: lead.status,
            source: lead.source,
          },
          crmUrl: `https://crm.adlight.kz/leads/${lead.id}`,
        };
      }

      case "search_projects": {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        const statusArg =
          typeof args.status === "string" &&
          Object.values(ProjectStatus).includes(args.status as ProjectStatus)
            ? (args.status as ProjectStatus)
            : undefined;
        const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 25);

        const where: Record<string, unknown> = {
          ...(statusArg ? { status: statusArg } : {}),
        };
        if (query) {
          where.OR = [
            { title: { contains: query, mode: "insensitive" } },
            { address: { contains: query, mode: "insensitive" } },
            { notes: { contains: query, mode: "insensitive" } },
            { company: { name: { contains: query, mode: "insensitive" } } },
            { client: { name: { contains: query, mode: "insensitive" } } },
            { client: { phone: { contains: query, mode: "insensitive" } } },
          ];
        }

        const projects = await prisma.project.findMany({
          where,
          take: limit,
          orderBy: { updatedAt: "desc" },
          include: {
            company: { select: { id: true, name: true } },
            client: { select: { id: true, name: true, phone: true } },
            _count: { select: { files: true, tasks: true, leads: true } },
          },
        });

        return {
          count: projects.length,
          projects: projects.map((p) => ({
            id: p.id,
            title: p.title,
            status: p.status,
            address: p.address,
            deadline: p.deadline,
            companyName: p.company?.name || null,
            clientName: p.client?.name || null,
            filesCount: p._count.files,
            tasksCount: p._count.tasks,
            leadsCount: p._count.leads,
            crmUrl: `https://crm.adlight.kz/projects/${p.id}`,
          })),
        };
      }

      case "get_project_details": {
        const projectId = String(args.projectId || "").trim();
        if (!projectId) return { error: "projectId обязателен" };

        const project = await prisma.project.findUnique({
          where: { id: projectId },
          include: {
            company: { select: { id: true, name: true } },
            client: { select: { id: true, name: true, phone: true } },
            files: { orderBy: { createdAt: "desc" } },
            tasks: {
              orderBy: { createdAt: "desc" },
              include: {
                subtasks: { orderBy: { order: "asc" } },
              },
            },
            activities: { orderBy: { createdAt: "desc" }, take: 15 },
            leads: {
              select: {
                id: true,
                name: true,
                phone: true,
                status: true,
                address: true,
                files: {
                  select: {
                    id: true,
                    name: true,
                    url: true,
                    mimeType: true,
                    category: true,
                  },
                },
              },
            },
          },
        });

        if (!project) return { error: "Проект не найден" };

        const fileMap = new Map<string, { id: string; name: string; category: string; mimeType: string; url: string }>();
        for (const f of project.files) {
          fileMap.set(f.id, {
            id: f.id,
            name: f.name,
            category: f.category,
            mimeType: f.mimeType,
            url: f.url,
          });
        }
        for (const l of project.leads) {
          for (const f of l.files) {
            if (!fileMap.has(f.id)) {
              fileMap.set(f.id, {
                id: f.id,
                name: f.name,
                category: f.category,
                mimeType: f.mimeType,
                url: f.url,
              });
            }
          }
        }

        return {
          id: project.id,
          title: project.title,
          status: project.status,
          address: project.address,
          twoGisUrl: project.twoGisUrl,
          deadline: project.deadline,
          notes: project.notes,
          ...(canSeeFinance ? { budget: project.budget } : {}),
          company: project.company,
          client: project.client,
          tasks: project.tasks,
          activities: project.activities,
          leads: project.leads.map((l) => ({
            id: l.id,
            name: l.name,
            phone: l.phone,
            status: l.status,
            address: l.address,
          })),
          files: Array.from(fileMap.values()),
          crmUrl: `https://crm.adlight.kz/projects/${project.id}`,
        };
      }

      case "create_project_from_lead": {
        const leadId = String(args.leadId || "").trim();
        if (!leadId) return { error: "leadId обязателен" };
        const title = typeof args.title === "string" ? args.title : undefined;

        const res = await ensureProjectForLead(leadId, {
          title,
          author: ctx.authorName,
        });

        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${leadId}`);
        revalidatePath("/admin/projects");
        revalidatePath(`/admin/projects/${res.projectId}`);

        return {
          ...res,
          crmUrl: `https://crm.adlight.kz/projects/${res.projectId}`,
        };
      }

      case "update_project_details": {
        const projectId = String(args.projectId || "").trim();
        if (!projectId) return { error: "projectId обязателен" };

        const existing = await prisma.project.findUnique({ where: { id: projectId } });
        if (!existing) return { error: "Проект не найден" };

        const statusArg =
          typeof args.status === "string" &&
          Object.values(ProjectStatus).includes(args.status as ProjectStatus)
            ? (args.status as ProjectStatus)
            : undefined;

        let nextNotes: string | undefined;
        if (typeof args.notes === "string") {
          nextNotes = args.notes.trim();
        } else if (typeof args.appendNotes === "string" && args.appendNotes.trim()) {
          const addition = args.appendNotes.trim();
          nextNotes = existing.notes ? `${existing.notes}\n\n${addition}` : addition;
        }

        const parsedDeadline = parseOptionalDate(
          typeof args.deadline === "string" ? args.deadline : undefined
        );

        const updated = await prisma.project.update({
          where: { id: projectId },
          data: {
            ...(typeof args.title === "string" && args.title.trim() ? { title: args.title.trim() } : {}),
            ...(statusArg ? { status: statusArg } : {}),
            ...(typeof args.address === "string" ? { address: args.address.trim() } : {}),
            ...(typeof args.twoGisUrl === "string" ? { twoGisUrl: args.twoGisUrl.trim() } : {}),
            ...(parsedDeadline ? { deadline: parsedDeadline } : {}),
            ...(canSeeFinance && typeof args.budget === "number" ? { budget: args.budget } : {}),
            ...(nextNotes !== undefined ? { notes: nextNotes } : {}),
          },
        });

        await prisma.leadActivity.create({
          data: {
            projectId,
            type: "NOTE",
            text: `Данные проекта обновлены через Telegram AI (${ctx.authorName})`,
            author: ctx.authorName,
          },
        });

        revalidatePath("/admin/projects");
        revalidatePath(`/admin/projects/${projectId}`);
        return {
          updated: true,
          project: {
            id: updated.id,
            title: updated.title,
            status: updated.status,
            address: updated.address,
            twoGisUrl: updated.twoGisUrl,
            deadline: updated.deadline,
          },
          crmUrl: `https://crm.adlight.kz/projects/${updated.id}`,
        };
      }

      case "add_project_comment": {
        const projectId = String(args.projectId || "").trim();
        const text = String(args.text || "").trim();
        const type = typeof args.type === "string" ? args.type : "NOTE";
        if (!projectId || !text) return { error: "projectId и text обязательны" };

        const activity = await prisma.leadActivity.create({
          data: {
            projectId,
            text,
            type,
            author: ctx.authorName,
          },
        });

        revalidatePath(`/admin/projects/${projectId}`);
        return {
          added: true,
          activityId: activity.id,
          crmUrl: `https://crm.adlight.kz/projects/${projectId}`,
        };
      }

      case "send_project_files": {
        const projectId = String(args.projectId || "").trim();
        if (!projectId) return { error: "projectId обязателен" };

        const category =
          typeof args.category === "string" ? (args.category as FileCategory) : undefined;
        const query =
          typeof args.query === "string" ? args.query.trim().toLowerCase() : "";

        const project = await prisma.project.findUnique({
          where: { id: projectId },
          include: {
            files: { orderBy: { createdAt: "desc" } },
            leads: {
              select: {
                files: { orderBy: { createdAt: "desc" } },
              },
            },
          },
        });

        if (!project) return { error: "Проект не найден" };

        const allFilesMap = new Map<string, { id: string; name: string; url: string; mimeType: string; category: FileCategory }>();
        for (const f of project.files) allFilesMap.set(f.id, f);
        for (const l of project.leads) {
          for (const f of l.files) {
            if (!allFilesMap.has(f.id)) allFilesMap.set(f.id, f);
          }
        }

        let files = Array.from(allFilesMap.values());
        if (category) files = files.filter((f) => f.category === category);
        if (query) files = files.filter((f) => f.name.toLowerCase().includes(query));

        if (files.length === 0) {
          return { sentImages: 0, documents: [], message: "Подходящих файлов в проекте не найдено" };
        }

        const images = files.filter((f) => f.mimeType.startsWith("image/")).slice(0, 10);
        const documents = files.filter((f) => !f.mimeType.startsWith("image/"));

        let sentImages = 0;
        if (images.length > 0) {
          const ok = await sendTelegramMediaGroup(
            ctx.botToken,
            ctx.chatId,
            images.map((i) => i.url),
            `📁 Файлы проекта <b>${project.title}</b> (${images.length} фото)`,
            { threadId: ctx.threadId }
          );
          if (ok) sentImages = images.length;
        }

        return {
          sentImages,
          documents: documents.map((d) => ({
            name: d.name,
            category: d.category,
            url: d.url,
          })),
          crmUrl: `https://crm.adlight.kz/projects/${project.id}`,
        };
      }

      case "attach_recent_photo_to_project": {
        const projectId = String(args.projectId || "").trim();
        if (!projectId) return { error: "projectId обязателен" };

        const recent = getRecentPhotos(ctx.chatId, ctx.threadId);
        if (recent.length === 0) {
          return {
            error:
              "В текущей сессии чата нет недавно загруженных фото. Попросите пользователя отправить фото ещё раз.",
          };
        }

        const photo = recent[0];
        const category =
          typeof args.category === "string"
            ? (args.category as FileCategory)
            : FileCategory.MEASUREMENT;
        const fileName =
          typeof args.caption === "string" && args.caption.trim()
            ? `${args.caption.trim()}.jpg`
            : `tg_project_${Date.now()}.jpg`;

        const saved = await prisma.leadFile.create({
          data: {
            projectId,
            name: fileName,
            url: photo.url,
            fileKey: photo.fileKey,
            size: photo.size,
            mimeType: photo.mimeType,
            category,
          },
        });

        await prisma.leadActivity.create({
          data: {
            projectId,
            text: `Прикреплён файл из Telegram: ${fileName}`,
            author: ctx.authorName,
            type: "NOTE",
          },
        });

        revalidatePath(`/admin/projects/${projectId}`);
        return {
          attached: true,
          file: saved,
          crmUrl: `https://crm.adlight.kz/projects/${projectId}`,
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
