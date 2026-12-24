export interface UploadedPhotoRef {
  url: string;
  fileKey: string;
  size: number;
  mimeType: string;
  caption?: string;
  uploadedAt: number;
}

interface ThreadSession {
  lastInteractionId?: string;
  turnCount: number;
  updatedAt: number;
  recentPhotos: UploadedPhotoRef[];
}

const SESSION_TTL_MS = 1000 * 60 * 20; // 20 минут — чтобы не копить дорогой контекст
const MAX_INTERACTION_TURNS = 6;
const UPDATE_DEDUP_TTL_MS = 1000 * 60 * 5; // 5 минут

const threadSessions = new Map<string, ThreadSession>();
const processedUpdates = new Map<number, number>();

export function getThreadKey(chatId: string | number, threadId?: number): string {
  return `${chatId}:${threadId ?? "main"}`;
}

export function isDuplicateUpdate(updateId?: number): boolean {
  if (typeof updateId !== "number") return false;
  const now = Date.now();

  for (const [id, ts] of processedUpdates.entries()) {
    if (now - ts > UPDATE_DEDUP_TTL_MS) {
      processedUpdates.delete(id);
    }
  }

  if (processedUpdates.has(updateId)) {
    return true;
  }
  processedUpdates.set(updateId, now);
  return false;
}

export function getThreadSession(chatId: string | number, threadId?: number): ThreadSession {
  const key = getThreadKey(chatId, threadId);
  const now = Date.now();
  const existing = threadSessions.get(key);

  if (existing && now - existing.updatedAt < SESSION_TTL_MS) {
    return existing;
  }

  const fresh: ThreadSession = { updatedAt: now, turnCount: 0, recentPhotos: [] };
  threadSessions.set(key, fresh);
  return fresh;
}

export function setLastInteractionId(
  chatId: string | number,
  threadId: number | undefined,
  interactionId: string
): void {
  const session = getThreadSession(chatId, threadId);
  session.turnCount += 1;
  if (session.turnCount >= MAX_INTERACTION_TURNS) {
    // Сбрасываем цепочку после 6 ходов, чтобы не раздувать входные токены
    session.lastInteractionId = undefined;
    session.turnCount = 0;
  } else {
    session.lastInteractionId = interactionId;
  }
  session.updatedAt = Date.now();
}

export function resetThreadSession(chatId: string | number, threadId?: number): void {
  const key = getThreadKey(chatId, threadId);
  threadSessions.delete(key);
}

export function pushRecentPhoto(
  chatId: string | number,
  threadId: number | undefined,
  photo: UploadedPhotoRef
): void {
  const session = getThreadSession(chatId, threadId);
  session.recentPhotos.unshift(photo);
  if (session.recentPhotos.length > 10) {
    session.recentPhotos = session.recentPhotos.slice(0, 10);
  }
  session.updatedAt = Date.now();
}

export function getRecentPhotos(
  chatId: string | number,
  threadId: number | undefined
): UploadedPhotoRef[] {
  return getThreadSession(chatId, threadId).recentPhotos;
}

export function isAuthorizedChat(chatId: string | number): boolean {
  const allowedChats = (process.env.TELEGRAM_CHAT_ID || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (allowedChats.length === 0) return true;
  return allowedChats.includes(String(chatId));
}

export function isFinanceAuthorizedUser(userId?: number): boolean {
  const adminIds = (process.env.TELEGRAM_ADMIN_USER_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  // Если список админов не задан явно, разрешаем всем участникам авторизованного чата
  if (adminIds.length === 0) return true;
  if (!userId) return false;
  return adminIds.includes(String(userId));
}

/**
 * Определяет, разрешён ли показ финансов (цен, авансов, кассы, смет) в текущем чате/ветке.
 * По умолчанию в группе/супергруппе финансы СКРЫТЫ везде, кроме веток из TELEGRAM_COMMERCIAL_THREADS.
 */
export function isFinanceAllowedContext(params: {
  chatType?: string;
  threadId?: number;
  userId?: number;
}): boolean {
  const isGroup = params.chatType === "group" || params.chatType === "supergroup";
  if (isGroup) {
    const commercialThreads = (process.env.TELEGRAM_COMMERCIAL_THREADS || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!params.threadId || !commercialThreads.includes(String(params.threadId))) {
      return false;
    }
  }

  return isFinanceAuthorizedUser(params.userId);
}

/**
 * Определяет, должен ли бот отвечать в супергруппе, чтобы не вмешиваться в обычную переписку.
 */
export function shouldBotRespondInGroup(params: {
  chatType?: string;
  text: string;
  hasPhoto: boolean;
  hasVoice: boolean;
  isReplyToBot: boolean;
  threadId?: number;
}): boolean {
  const isGroup = params.chatType === "group" || params.chatType === "supergroup";
  if (!isGroup) return true;

  const trimmed = params.text.trim();
  const lower = trimmed.toLowerCase();

  // Команды /... всегда обрабатываются
  if (trimmed.startsWith("/")) return true;

  // Ответ на сообщение бота
  if (params.isReplyToBot) return true;

  // Ветки, где бот отвечает на все сообщения (опционально через env)
  const activeThreads = (process.env.TELEGRAM_ACTIVE_THREADS || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (params.threadId && activeThreads.includes(String(params.threadId))) {
    return true;
  }

  // Упоминание @botname или обращение к боту
  const botUsername = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "").toLowerCase();
  if (botUsername && lower.includes(`@${botUsername}`)) return true;

  if (
    /^(бот|ассистент|adlight|адлайт|crm|срм)[\s,!:.-]/i.test(trimmed) ||
    /^(бот|ассистент|adlight|адлайт)$/i.test(trimmed)
  ) {
    return true;
  }

  // Голосовые сообщения в активных ветках или при явном включении авто-голоса
  if (params.hasVoice && process.env.TELEGRAM_VOICE_ALL_THREADS === "true") {
    return true;
  }

  // Фото или голос с подписью/обращением
  if (params.hasPhoto && trimmed.length > 0) {
    return true;
  }

  return false;
}
