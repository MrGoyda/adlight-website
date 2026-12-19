import { getThreadSession, setLastInteractionId } from "./context";
import { CRM_TOOLS, executeCrmTool, type ToolContext } from "./tools";

const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const DEFAULT_PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-4-hydrogen";
const MAX_TOOL_ITERATIONS = 8;

interface InteractionStep {
  type?: string;
  id?: string;
  name?: string;
  arguments?: Record<string, unknown>;
  content?: Array<{ type?: string; text?: string }>;
}

interface InteractionResponse {
  id?: string;
  status?: string;
  steps?: InteractionStep[];
  error?: { message?: string; code?: string };
}

export type GeminiInputPart =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mime_type: string }
  | { type: "audio"; data: string; mime_type: string };

function buildSystemInstruction(ctx: ToolContext): string {
  const nowStr = new Date().toLocaleString("ru-RU", {
    timeZone: "Asia/Almaty",
    dateStyle: "full",
    timeStyle: "short",
  });

  return [
    "Ты — умный CRM-ассистент рекламно-производственной компании ADLight (г. Астана, Казахстан).",
    `Текущая дата и время (Астана): ${nowStr}.`,
    `Собеседник: ${ctx.authorName}${ctx.threadId ? `, ветка супергруппы ID: ${ctx.threadId}` : ""}.`,
    "",
    "Правила работы:",
    "1. Для любых данных из CRM и сайта (заказы, размеры, сметы, фото, планы, склад, финансы, кейсы портфолио, отзывы, страницы сайта) ВСЕГДА используй инструменты (tools), не выдумывай цифры, статусы и имена.",
    "1a. Если спрашивают ТОЧНОЕ КОЛИЧЕСТВО лидов/заявок («сколько всего», «сколько в архиве/отмене/необработанных/в корзине») — ВСЕГДА вызывай get_leads_stats, а не считай по длине списка из search_leads.",
    "2. Если пользователь просит показать/скинуть фото по заказу — сначала найди заказ (если id неизвестен), затем вызови send_lead_photos.",
    "3. Если пользователь отправил фото в чат и просит прикрепить его к заказу — найди заказ и вызови attach_recent_photo_to_lead.",
    "4. Если сотрудник прислал голосовое или текстовый отчёт с замера/цеха/монтажа: сначала найди нужный заказ (search_leads) или задачу (get_tasks), затем запиши размеры/детали/ссылку на 2GIS в update_lead_details (twoGisUrl), добавь заметку в add_lead_note или создай/обнови задачу цеха (create_task с subtasks, update_task_status, toggle_subtask). Если клиент новый — создай заявку через create_lead.",
    "5. Если у заказа есть twoGisUrl и сотрудник спрашивает адрес/маршрут — обязательно отдавай кликабельную ссылку 2GIS (<a href=\"...\">Открыть маршрут в 2GIS</a>).",
    "5a. Если просят сделать просчёт вывески — НЕ считай в уме: передай параметры в calculate_sign_estimate и выведи пользователю: себестоимость материалов, логистику/вышку, цену ×2.5, цену ×3.0, цену по высоте букв (если есть) и среднее.",
    "6. Для задач цеха подбирай точный stage: MEASUREMENT (замер), SUPPLY (закуп), PRODUCTION (раскрой/фрезеровка/лазер), ASSEMBLY (сборка букв/диодов), INSTALLATION (монтаж), HANDOVER (сдача), GENERAL (общие). Если назван исполнитель — проверь get_team_members.",
    "6. Отвечай на русском языке, кратко и структурированно (что распознано, к какому заказу/задаче привязано, ссылка на CRM), используя HTML-теги Telegram (<b>, <i>, <code>, <a href=\"...\">). Не используй Markdown (** или #). Указывай только реально отправленные фото и реальные данные из инструментов.",
    "7. Если найдено несколько похожих заказов — выведи короткий список и уточни, какой именно нужен.",
  ].join("\n");
}

async function callInteractionsApi(
  apiKey: string,
  payload: Record<string, unknown>,
  modelOverride?: string
): Promise<{ ok: boolean; status: number; data: InteractionResponse }> {
  const model = modelOverride || process.env.GEMINI_MODEL || DEFAULT_PRIMARY_MODEL;
  const res = await fetch(INTERACTIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({ ...payload, model }),
  });

  const data = (await res.json().catch(() => ({}))) as InteractionResponse;
  return { ok: res.ok, status: res.status, data };
}

async function callWithFallback(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<InteractionResponse> {
  const primaryModel = process.env.GEMINI_MODEL || DEFAULT_PRIMARY_MODEL;
  const first = await callInteractionsApi(apiKey, payload, primaryModel);

  if (first.ok) {
    return first.data;
  }

  // При перегрузке (503/429) или недоступности основной модели автоматически переключаемся на fallback
  if (
    primaryModel !== FALLBACK_MODEL &&
    (first.status === 503 || first.status === 429 || first.status === 404)
  ) {
    console.warn(
      `[Gemini Interactions] ${primaryModel} returned ${first.status}, falling back to ${FALLBACK_MODEL}`
    );
    const second = await callInteractionsApi(apiKey, payload, FALLBACK_MODEL);
    if (second.ok) {
      return second.data;
    }
    throw new Error(
      second.data?.error?.message || `Gemini fallback HTTP ${second.status}`
    );
  }

  throw new Error(first.data?.error?.message || `Gemini HTTP ${first.status}`);
}

function extractModelText(interaction: InteractionResponse): string {
  const steps = interaction.steps || [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step.type === "model_output" && Array.isArray(step.content)) {
      const texts = step.content
        .filter((c) => c.type === "text" && typeof c.text === "string")
        .map((c) => c.text || "");
      if (texts.length > 0) return texts.join("\n").trim();
    }
  }
  return "";
}

export async function runTelegramAssistant(
  input: string | GeminiInputPart[],
  ctx: ToolContext
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return "⚠️ <code>GEMINI_API_KEY</code> не настроен в переменных окружения.";
  }

  const session = getThreadSession(ctx.chatId, ctx.threadId);
  const basePayload: Record<string, unknown> = {
    system_instruction: buildSystemInstruction(ctx),
    tools: CRM_TOOLS,
    input,
  };

  if (session.lastInteractionId) {
    basePayload.previous_interaction_id = session.lastInteractionId;
  }

  let current: InteractionResponse;
  try {
    current = await callWithFallback(apiKey, basePayload);
  } catch (err) {
    // Если previous_interaction_id устарел или невалиден — повторяем запрос с чистого листа
    if (session.lastInteractionId) {
      delete basePayload.previous_interaction_id;
      current = await callWithFallback(apiKey, basePayload);
    } else {
      throw err;
    }
  }

  if (current.id) {
    setLastInteractionId(ctx.chatId, ctx.threadId, current.id);
  }

  let iterations = 0;
  while (current.status === "requires_action" && iterations < MAX_TOOL_ITERATIONS) {
    iterations++;
    const functionCalls = (current.steps || []).filter(
      (s) => s.type === "function_call" && s.name && s.id
    );

    if (functionCalls.length === 0) break;

    const toolResults = await Promise.all(
      functionCalls.map(async (fc) => {
        const result = await executeCrmTool(
          fc.name || "",
          fc.arguments || {},
          ctx
        );
        return {
          type: "function_result",
          call_id: fc.id,
          name: fc.name,
          result,
        };
      })
    );

    current = await callWithFallback(apiKey, {
      system_instruction: buildSystemInstruction(ctx),
      tools: CRM_TOOLS,
      previous_interaction_id: current.id,
      input: toolResults,
    });

    if (current.id) {
      setLastInteractionId(ctx.chatId, ctx.threadId, current.id);
    }
  }

  // Если модель всё ещё в requires_action после MAX_TOOL_ITERATIONS — просим финальный текст без инструментов
  if (current.status === "requires_action" && current.id) {
    current = await callWithFallback(apiKey, {
      system_instruction: buildSystemInstruction(ctx),
      previous_interaction_id: current.id,
      input: "Дай пользователю чёткий и полезный итоговый ответ на основе уже собранных данных.",
    });
    if (current.id) {
      setLastInteractionId(ctx.chatId, ctx.threadId, current.id);
    }
  }

  let finalText = extractModelText(current);

  // Фоллбэк: если модель вернула пустой текст (например, после голосового + tool_call),
  // делаем один лёгкий запрос на завершение ответа по previous_interaction_id
  if (!finalText && current.id) {
    console.warn("[Gemini Interactions] Empty text, retrying final summary. Status:", current.status);
    const retry = await callWithFallback(apiKey, {
      system_instruction: buildSystemInstruction(ctx),
      previous_interaction_id: current.id,
      input: "Сформулируй краткий текстовый ответ для пользователя по результатам выполненного запроса.",
    });
    if (retry.id) {
      setLastInteractionId(ctx.chatId, ctx.threadId, retry.id);
    }
    finalText = extractModelText(retry);
  }

  return (
    finalText ||
    "Готово, но модель не вернула текстовый ответ. Попробуйте переформулировать запрос."
  );
}
