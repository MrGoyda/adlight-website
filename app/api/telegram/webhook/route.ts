import { NextResponse } from "next/server";
import { LeadStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendMetaConversionEvent, sendYandexConversionEvent } from "@/lib/analytics";
import {
  answerCallbackQuery,
  downloadTelegramFile,
  sendChatAction,
  sendTelegramMessage,
  uploadBufferToR2,
} from "@/lib/telegram/api";
import {
  isAuthorizedChat,
  isDuplicateUpdate,
  isFinanceAllowedContext,
  pushRecentPhoto,
  resetThreadSession,
  shouldBotRespondInGroup,
} from "@/lib/telegram/context";
import { runTelegramAssistant, type GeminiInputPart } from "@/lib/telegram/gemini";

interface TelegramUser {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  username?: string;
}

interface TelegramPhotoSize {
  file_id: string;
  file_size?: number;
}

interface TelegramMessage {
  message_id: number;
  message_thread_id?: number;
  from?: TelegramUser;
  chat: {
    id: number;
    type?: string;
    title?: string;
  };
  reply_to_message?: {
    from?: TelegramUser;
  };
  text?: string;
  caption?: string;
  photo?: TelegramPhotoSize[];
  voice?: {
    file_id: string;
    mime_type?: string;
  };
}

interface TelegramUpdate {
  update_id?: number;
  callback_query?: {
    id: string;
    data?: string;
    from?: TelegramUser;
    message?: TelegramMessage;
  };
  message?: TelegramMessage;
}

export async function POST(req: Request) {
  try {
    const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (webhookSecret) {
      const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token");
      if (incomingSecret !== webhookSecret) {
        console.warn("[Telegram Webhook] Unauthorized attempt with invalid secret token");
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = (await req.json()) as TelegramUpdate;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;

    if (!botToken) {
      console.warn("TELEGRAM_BOT_TOKEN is not configured");
      return NextResponse.json({ ok: true });
    }

    if (isDuplicateUpdate(body.update_id)) {
      return NextResponse.json({ ok: true });
    }

    // ─────────────────────────────────────────────────────────────
    // 1. ОБРАБОТКА CALLBACK_QUERY (ИНЛАЙН-КНОПКИ)
    // ─────────────────────────────────────────────────────────────
    if (body.callback_query) {
      const callback = body.callback_query;
      const callbackData = callback.data || "";

      if (callbackData.startsWith("lead_qualify:")) {
        const [, leadId, rawStatus] = callbackData.split(":");
        const newStatus = rawStatus as LeadStatus;

        const lead = await prisma.lead.findUnique({ where: { id: leadId } });
        if (lead) {
          const updatedLead = await prisma.lead.update({
            where: { id: leadId },
            data: { status: newStatus },
          });

          const managerName = callback.from?.first_name || "Менеджер";
          await prisma.leadActivity.create({
            data: {
              leadId: lead.id,
              text: `Статус изменен через Telegram: ${newStatus}`,
              author: managerName,
              type: "STATUS_CHANGE",
            },
          });

          if (newStatus === LeadStatus.PROCESSED || newStatus === LeadStatus.COMPLETED) {
            const revenue = updatedLead.revenue || updatedLead.prepayment || 50000;

            await sendMetaConversionEvent({
              name: updatedLead.name,
              phone: updatedLead.phone,
              revenue,
              fbBrowserId: updatedLead.fbBrowserId,
              leadId: updatedLead.id,
            });

            if (updatedLead.googleClientId) {
              const { sendGoogleOfflineConversion } = await import("@/lib/analytics");
              await sendGoogleOfflineConversion(updatedLead.googleClientId, revenue);
            }

            if (updatedLead.yandexClientId) {
              await sendYandexConversionEvent(updatedLead.yandexClientId, revenue);
            }
          }

          await answerCallbackQuery(
            botToken,
            callback.id,
            `✅ Статус лида "${lead.name}" обновлен на ${newStatus}`
          );

          const statusLabels: Record<string, string> = {
            IN_PROGRESS: "🟢 Принят в работу",
            PROCESSED: "💰 Оплачен (В производстве)",
            CANCELLED: "🔴 Отменен / Спам",
          };

          if (callback.message) {
            await fetch(`https://api.telegram.org/bot${botToken}/editMessageReplyMarkup`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: callback.message.chat.id,
                message_id: callback.message.message_id,
                reply_markup: {
                  inline_keyboard: [
                    [
                      {
                        text: `✅ ${statusLabels[newStatus] || newStatus}`,
                        callback_data: "none",
                      },
                    ],
                  ],
                },
              }),
            });
          }
        }
      }

      return NextResponse.json({ ok: true });
    }

    // ─────────────────────────────────────────────────────────────
    // 2. ОБРАБОТКА СООБЩЕНИЙ В ЛИЧКЕ И СУПЕРГРУППЕ
    // ─────────────────────────────────────────────────────────────
    if (!body.message) {
      return NextResponse.json({ ok: true });
    }

    const message = body.message;
    const chatId = message.chat.id;
    const threadId = message.message_thread_id;
    const userId = message.from?.id;
    const authorName =
      message.from?.first_name || message.from?.username || "Сотрудник";

    const rawText = (message.text || message.caption || "").trim();
    const cleanedText = rawText.replace(/@[a-zA-Z0-9_]+/g, "").trim();
    const lowerText = cleanedText.toLowerCase();

    // Команда /id доступна до проверки TELEGRAM_CHAT_ID, чтобы легко узнать ID новой группы и веток
    if (lowerText === "/id") {
      const financeAllowed = isFinanceAllowedContext({
        chatType: message.chat.type,
        threadId,
        userId,
      });
      await sendTelegramMessage(
        botToken,
        chatId,
        [
          `🆔 <b>Идентификаторы чата</b>`,
          `• <code>chatId</code>: <code>${chatId}</code>`,
          `• <code>threadId</code>: <code>${threadId ?? "нет (основной чат)"}</code>`,
          `• <code>userId</code>: <code>${userId ?? "неизвестно"}</code>`,
          `• <code>chatType</code>: <code>${message.chat.type || "unknown"}</code>`,
          `• Финансы и цены: ${financeAllowed ? "💰 разрешены (коммерческая ветка)" : "🔒 скрыты по умолчанию"}`,
        ].join("\n"),
        { threadId, replyToMessageId: message.message_id }
      );
      return NextResponse.json({ ok: true });
    }

    if (!isAuthorizedChat(chatId)) {
      console.warn(`[Telegram Webhook] Unauthorized access attempt from chatId: ${chatId}`);
      if (message.chat.type === "private") {
        await sendTelegramMessage(
          botToken,
          chatId,
          `🔒 Доступ ограничен. Ваш chatId: <code>${chatId}</code>`
        );
      }
      return NextResponse.json({ ok: true });
    }

    const hasPhoto = Boolean(message.photo && message.photo.length > 0);
    const hasVoice = Boolean(message.voice?.file_id);
    const isReplyToBot = Boolean(message.reply_to_message?.from?.is_bot);

    // ── А. ПРЕДЗАГРУЗКА ФОТО В CLOUDFLARE R2 ──
    let uploadedPhotoData: { url: string; base64: string; mimeType: string } | null = null;
    if (hasPhoto && message.photo) {
      const bestPhoto = message.photo[message.photo.length - 1];
      const downloaded = await downloadTelegramFile(botToken, bestPhoto.file_id);
      if (downloaded) {
        const fileKey = `telegram/${Date.now()}-${bestPhoto.file_id}.jpg`;
        const publicUrl = await uploadBufferToR2(downloaded.buffer, fileKey, "image/jpeg");

        pushRecentPhoto(chatId, threadId, {
          url: publicUrl,
          fileKey,
          size: bestPhoto.file_size || downloaded.buffer.length,
          mimeType: "image/jpeg",
          caption: rawText,
          uploadedAt: Date.now(),
        });

        uploadedPhotoData = {
          url: publicUrl,
          base64: downloaded.buffer.toString("base64"),
          mimeType: "image/jpeg",
        };
      }
    }

    // Проверяем, обращаются ли к боту (в супергруппе игнорируем обычную переписку)
    if (
      !shouldBotRespondInGroup({
        chatType: message.chat.type,
        text: rawText,
        hasPhoto,
        hasVoice,
        isReplyToBot,
        threadId,
      })
    ) {
      return NextResponse.json({ ok: true });
    }

    // ── Б. БЫСТРЫЕ КОМАНДЫ ──
    if (lowerText === "/start" || lowerText === "/help" || lowerText === "помощь" || lowerText === "меню") {
      const welcomeText = [
        "⚡️ <b>AI-Ассистент CRM ADLight</b>",
        "",
        "Я работаю с базой заказов, фото, сметами, складом и планами цеха:",
        "• <i>«Найди заказ PolBar и скинь фото»</i>",
        "• <i>«Обнови размеры по заказу Аслан: 3.5м х 0.8м, акрил 3мм»</i>",
        "• <i>«Добавь план в цех на завтра: раскрой букв для PolBar»</i>",
        "• <i>«Какие задачи горят на этой неделе?»</i>",
        "• Отправьте фото + подпись (например: <i>«Замер фасада для PolBar»</i>) — сохраню в R2 и прикреплю к сделке.",
        "",
        "Команды: <code>/kassa</code> · <code>/leads</code> · <code>/id</code> · <code>/reset</code>",
      ].join("\n");

      await sendTelegramMessage(botToken, chatId, welcomeText, {
        threadId,
        replyToMessageId: message.message_id,
      });
      return NextResponse.json({ ok: true });
    }

    if (lowerText === "/reset") {
      resetThreadSession(chatId, threadId);
      await sendTelegramMessage(
        botToken,
        chatId,
        "🧹 Контекст диалога в этой ветке сброшен.",
        { threadId, replyToMessageId: message.message_id }
      );
      return NextResponse.json({ ok: true });
    }

    if (lowerText === "/kassa" || lowerText === "/finance" || lowerText === "касса" || lowerText === "💼 касса") {
      if (!isFinanceAllowedContext({ chatType: message.chat.type, threadId, userId })) {
        await sendTelegramMessage(
          botToken,
          chatId,
          "🔒 Финансовая сводка скрыта в этой ветке. Используйте коммерческую ветку или личный чат.",
          { threadId, replyToMessageId: message.message_id }
        );
        return NextResponse.json({ ok: true });
      }

      const [state, withdrawals] = await Promise.all([
        prisma.companyState.findUnique({ where: { id: "global" } }),
        prisma.dbTransaction.groupBy({
          by: ["partner"],
          where: { type: "WITHDRAWAL_PARTNER" },
          _sum: { amount: true },
        }),
      ]);

      const cashbox = state?.cashbox || 0;
      const daniil = withdrawals.find((w) => w.partner === "DANIIL")?._sum.amount || 0;
      const elisey = withdrawals.find((w) => w.partner === "ELISEY")?._sum.amount || 0;

      await sendTelegramMessage(
        botToken,
        chatId,
        [
          "💼 <b>Финансовый баланс ADLight</b>",
          "──────────────────",
          `💵 <b>Касса фирмы:</b> <code>${cashbox.toLocaleString("ru")} ₸</code>`,
          `▫️ Даниил: <code>${daniil.toLocaleString("ru")} ₸</code>`,
          `▫️ Елисей: <code>${elisey.toLocaleString("ru")} ₸</code>`,
          "──────────────────",
          `🔗 <a href="https://crm.adlight.kz/finance">Открыть финансы в CRM</a>`,
        ].join("\n"),
        { threadId, replyToMessageId: message.message_id }
      );
      return NextResponse.json({ ok: true });
    }

    if (lowerText === "/leads" || lowerText === "/status" || lowerText === "лиды" || lowerText === "📋 заявки") {
      const [newCount, inProgressCount, processedCount, recentNew] = await Promise.all([
        prisma.lead.count({ where: { status: "NEW", deletedAt: null } }),
        prisma.lead.count({ where: { status: "IN_PROGRESS", deletedAt: null } }),
        prisma.lead.count({ where: { status: "PROCESSED", deletedAt: null } }),
        prisma.lead.findMany({
          where: { status: "NEW", deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, name: true, phone: true },
        }),
      ]);

      const lines = [
        "📋 <b>Сводка по заказам ADLight</b>",
        "──────────────────",
        `🔥 Новые: <b>${newCount}</b>`,
        `⚙️ В работе: <b>${inProgressCount}</b>`,
        `🏭 В производстве: <b>${processedCount}</b>`,
      ];

      if (recentNew.length > 0) {
        lines.push("", "<b>Свежие необработанные:</b>");
        recentNew.forEach((l, idx) => {
          lines.push(
            `${idx + 1}. <b>${l.name}</b> — <a href="tel:${l.phone}">${l.phone}</a> (<a href="https://crm.adlight.kz/leads/${l.id}">CRM</a>)`
          );
        });
      }

      await sendTelegramMessage(botToken, chatId, lines.join("\n"), {
        threadId,
        replyToMessageId: message.message_id,
      });
      return NextResponse.json({ ok: true });
    }

    // ── В. ПЕРЕДАЧА ЗАПРОСА В GEMINI AI-АССИСТЕНТ ──
    await sendChatAction(botToken, chatId, "typing", threadId);

    const toolCtx = {
      botToken,
      chatId,
      chatType: message.chat.type,
      threadId,
      userId,
      authorName,
    };

    try {
      let assistantInput: string | GeminiInputPart[] = cleanedText || rawText;

      if (uploadedPhotoData) {
        const parts: GeminiInputPart[] = [
          {
            type: "image",
            data: uploadedPhotoData.base64,
            mime_type: uploadedPhotoData.mimeType,
          },
          {
            type: "text",
            text:
              cleanedText ||
              "Пользователь загрузил это фото (уже сохранено в R2). Помоги прикрепить его к заказу, если указаны детали.",
          },
        ];
        assistantInput = parts;
      } else if (hasVoice && message.voice) {
        const voiceFile = await downloadTelegramFile(botToken, message.voice.file_id);
        if (voiceFile) {
          assistantInput = [
            {
              type: "audio",
              data: voiceFile.buffer.toString("base64"),
              mime_type: message.voice.mime_type || "audio/ogg",
            },
            {
              type: "text",
              text: "Расшифруй голосовое сообщение сотрудника и выполни его запрос в CRM.",
            },
          ];
        }
      }

      if (
        typeof assistantInput === "string" &&
        !assistantInput.trim()
      ) {
        return NextResponse.json({ ok: true });
      }

      const reply = await runTelegramAssistant(assistantInput, toolCtx);

      await sendTelegramMessage(botToken, chatId, reply, {
        threadId,
        replyToMessageId: message.message_id,
      });
    } catch (aiErr) {
      console.error("[Telegram AI Assistant] Error:", aiErr);
      await sendTelegramMessage(
        botToken,
        chatId,
        "⚠️ Не удалось обработать запрос через Gemini. Попробуйте ещё раз или используйте <code>/help</code>.",
        { threadId, replyToMessageId: message.message_id }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error processing Telegram webhook:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
