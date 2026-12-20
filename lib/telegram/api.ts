import { PutObjectCommand } from "@aws-sdk/client-s3";
import { r2Client, R2_BUCKET_NAME, R2_PUBLIC_URL } from "@/lib/r2";

export interface SendMessageOptions {
  threadId?: number;
  replyToMessageId?: number;
  replyMarkup?: Record<string, unknown>;
  parseMode?: "HTML" | "Markdown";
}

function splitLongText(text: string, maxLength = 3900): string[] {
  if (text.length <= maxLength) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > 0) {
    if (remaining.length <= maxLength) {
      chunks.push(remaining);
      break;
    }
    let splitIdx = remaining.lastIndexOf("\n", maxLength);
    if (splitIdx < maxLength * 0.5) {
      splitIdx = remaining.lastIndexOf(" ", maxLength);
    }
    if (splitIdx < 1) {
      splitIdx = maxLength;
    }
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }
  return chunks;
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string | number,
  text: string,
  options: SendMessageOptions = {}
): Promise<boolean> {
  const chunks = splitLongText(text);
  let allOk = true;

  for (let i = 0; i < chunks.length; i++) {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text: chunks[i],
      disable_web_page_preview: true,
    };

    if (options.parseMode !== undefined) {
      payload.parse_mode = options.parseMode;
    } else {
      payload.parse_mode = "HTML";
    }

    if (options.threadId) {
      payload.message_thread_id = options.threadId;
    }
    if (i === 0 && options.replyToMessageId) {
      payload.reply_to_message_id = options.replyToMessageId;
    }
    if (i === chunks.length - 1 && options.replyMarkup) {
      payload.reply_markup = options.replyMarkup;
    }

    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        // Fallback: если Telegram отклонил HTML-разметку, отправляем plain text
        const fallbackPayload = { ...payload };
        delete fallbackPayload.parse_mode;
        const retryRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fallbackPayload),
        });
        if (!retryRes.ok) {
          allOk = false;
        }
      }
    } catch (err) {
      console.error("[Telegram API] sendMessage failed:", err);
      allOk = false;
    }
  }

  return allOk;
}

async function sendPhotoOrDocumentBuffer(
  botToken: string,
  chatId: string | number,
  fileUrl: string,
  caption?: string,
  options: SendMessageOptions = {}
): Promise<boolean> {
  try {
    const fileRes = await fetch(fileUrl);
    if (!fileRes.ok) {
      console.error("[Telegram API] Failed to fetch media buffer:", fileRes.status, fileUrl);
      return false;
    }
    const contentType = fileRes.headers.get("content-type") || "image/jpeg";
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";
    const buffer = await fileRes.arrayBuffer();
    const blob = new Blob([buffer], { type: contentType });

    const buildForm = (fieldName: "photo" | "document") => {
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append(fieldName, blob, `file.${ext}`);
      if (caption) {
        form.append("caption", caption.slice(0, 1000));
        form.append("parse_mode", "HTML");
      }
      if (options.threadId) {
        form.append("message_thread_id", String(options.threadId));
      }
      if (options.replyToMessageId) {
        form.append("reply_to_message_id", String(options.replyToMessageId));
      }
      return form;
    };

    // 1. Пробуем отправить как photo через multipart/form-data
    const photoRes = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
      method: "POST",
      body: buildForm("photo"),
    });
    if (photoRes.ok) return true;

    const photoErr = await photoRes.text();
    console.warn("[Telegram API] sendPhoto buffer failed, falling back to sendDocument:", photoErr);

    // 2. Fallback на sendDocument (спасает для длинных вертикальных/широких макетов)
    const docRes = await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, {
      method: "POST",
      body: buildForm("document"),
    });
    if (!docRes.ok) {
      console.error("[Telegram API] sendDocument failed:", await docRes.text());
    }
    return docRes.ok;
  } catch (err) {
    console.error("[Telegram API] sendPhotoOrDocumentBuffer error:", err);
    return false;
  }
}

export async function sendTelegramPhoto(
  botToken: string,
  chatId: string | number,
  photoUrl: string,
  caption?: string,
  options: SendMessageOptions = {}
): Promise<boolean> {
  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      photo: photoUrl,
      parse_mode: "HTML",
    };
    if (caption) payload.caption = caption.slice(0, 1000);
    if (options.threadId) payload.message_thread_id = options.threadId;
    if (options.replyToMessageId) payload.reply_to_message_id = options.replyToMessageId;

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) return true;

    console.warn("[Telegram API] sendPhoto by URL failed, retrying via buffer:", await res.text());
    return sendPhotoOrDocumentBuffer(botToken, chatId, photoUrl, caption, options);
  } catch (err) {
    console.error("[Telegram API] sendPhoto failed:", err);
    return sendPhotoOrDocumentBuffer(botToken, chatId, photoUrl, caption, options);
  }
}

export async function sendTelegramMediaGroup(
  botToken: string,
  chatId: string | number,
  photoUrls: string[],
  caption?: string,
  options: SendMessageOptions = {}
): Promise<boolean> {
  const validUrls = photoUrls.slice(0, 10);
  if (validUrls.length === 0) return false;
  if (validUrls.length === 1) {
    return sendTelegramPhoto(botToken, chatId, validUrls[0], caption, options);
  }

  try {
    const media = validUrls.map((url, idx) => ({
      type: "photo",
      media: url,
      ...(idx === 0 && caption ? { caption: caption.slice(0, 1000), parse_mode: "HTML" } : {}),
    }));

    const payload: Record<string, unknown> = {
      chat_id: chatId,
      media,
    };
    if (options.threadId) payload.message_thread_id = options.threadId;
    if (options.replyToMessageId) payload.reply_to_message_id = options.replyToMessageId;

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMediaGroup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) return true;

    console.warn("[Telegram API] sendMediaGroup by URL failed, sending individually via buffer:", await res.text());
    let anySent = false;
    for (let i = 0; i < validUrls.length; i++) {
      const ok = await sendPhotoOrDocumentBuffer(
        botToken,
        chatId,
        validUrls[i],
        i === 0 ? caption : undefined,
        options
      );
      if (ok) anySent = true;
    }
    return anySent;
  } catch (err) {
    console.error("[Telegram API] sendMediaGroup failed:", err);
    let anySent = false;
    for (let i = 0; i < validUrls.length; i++) {
      const ok = await sendPhotoOrDocumentBuffer(
        botToken,
        chatId,
        validUrls[i],
        i === 0 ? caption : undefined,
        options
      );
      if (ok) anySent = true;
    }
    return anySent;
  }
}

export async function sendChatAction(
  botToken: string,
  chatId: string | number,
  action: "typing" | "upload_photo",
  threadId?: number
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      action,
    };
    if (threadId) payload.message_thread_id = threadId;

    await fetch(`https://api.telegram.org/bot${botToken}/sendChatAction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-critical indicator
  }
}

export async function answerCallbackQuery(
  botToken: string,
  callbackQueryId: string,
  text?: string,
  showAlert = false
): Promise<void> {
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text,
        show_alert: showAlert,
      }),
    });
  } catch (err) {
    console.error("[Telegram API] answerCallbackQuery failed:", err);
  }
}

export async function downloadTelegramFile(
  botToken: string,
  fileId: string
): Promise<{ buffer: Buffer; filePath: string } | null> {
  try {
    const fileRes = await fetch(
      `https://api.telegram.org/bot${botToken}/getFile?file_id=${encodeURIComponent(fileId)}`
    );
    const fileData = (await fileRes.json()) as {
      ok?: boolean;
      result?: { file_path?: string };
    };

    const filePath = fileData.result?.file_path;
    if (!fileData.ok || !filePath) return null;

    const downloadUrl = `https://api.telegram.org/file/bot${botToken}/${filePath}`;
    const res = await fetch(downloadUrl);
    if (!res.ok) return null;

    const arrayBuffer = await res.arrayBuffer();
    return { buffer: Buffer.from(arrayBuffer), filePath };
  } catch (err) {
    console.error("[Telegram API] downloadTelegramFile failed:", err);
    return null;
  }
}

export async function uploadBufferToR2(
  buffer: Buffer,
  key: string,
  mimeType: string
): Promise<string> {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      ContentDisposition: "inline",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return `${R2_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
}
