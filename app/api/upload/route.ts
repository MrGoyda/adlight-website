import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET_NAME, R2_PUBLIC_URL } from "@/lib/r2";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, registerFailedAttempt } from "@/lib/rateLimit";
import { headers } from "next/headers";
import { applyAdlightWatermark, shouldWatermarkUpload } from "@/lib/watermark";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_FOLDERS = new Set(["portfolio", "reviews", "leads", "warehouse", "documents", "general"]);

const ALLOWED_EXTENSIONS = new Set([
  "jpg", "jpeg", "png", "webp", "gif",
  "pdf", "xlsx", "xls", "docx", "doc", "pptx", "ppt", "csv", "txt",
  "dxf", "dwg", "cdr", "ai", "svg",
  "mp4", "mov", "zip", "rar"
]);

function detectMimeType(fileName: string, clientMime?: string | null): string {
  if (clientMime && clientMime !== "application/octet-stream" && clientMime.trim() !== "") {
    return clientMime;
  }
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf": return "application/pdf";
    case "xlsx": return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    case "xls": return "application/vnd.ms-excel";
    case "docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case "doc": return "application/msword";
    case "pptx": return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    case "ppt": return "application/vnd.ms-powerpoint";
    case "csv": return "text/csv; charset=utf-8";
    case "txt": return "text/plain; charset=utf-8";
    case "png": return "image/png";
    case "jpg":
    case "jpeg": return "image/jpeg";
    case "webp": return "image/webp";
    case "gif": return "image/gif";
    case "svg": return "image/svg+xml";
    case "mp4": return "video/mp4";
    case "mov": return "video/quicktime";
    case "zip": return "application/zip";
    default: return "application/octet-stream";
  }
}

export async function POST(req: Request) {
  try {
    // 1. Проверка авторизации: только авторизованные сотрудники могут загружать файлы
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Доступ запрещен. Требуется авторизация." }, { status: 401 });
    }

    // 2. Rate limiting по IP (защита от исчерпания дискового пространства)
    const headerList = await headers();
    const clientIp = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateCheck = checkRateLimit(`upload:${clientIp}`);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.error }, { status: 429 });
    }

    const contentType = req.headers.get("content-type") || "";

    // 3. Прямая загрузка через FormData
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      let folder = (formData.get("folder") as string) || "general";

      // Валидация папки (защита от path traversal)
      if (!ALLOWED_FOLDERS.has(folder)) {
        folder = "general";
      }

      if (!file) {
        return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `Файл слишком большой. Максимальный размер: ${MAX_FILE_SIZE / (1024 * 1024)} МБ` }, { status: 413 });
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        registerFailedAttempt(`upload:${clientIp}`);
        return NextResponse.json({ error: "Недопустимый формат файла. Исполняемые файлы и скрипты запрещены." }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const rawBuffer = Buffer.from(bytes);
      const skipWatermark = formData.get("watermark") === "false";
      const watermarkApplied = shouldWatermarkUpload(folder, file.name, skipWatermark);

      const finalBuffer = watermarkApplied
        ? await applyAdlightWatermark(rawBuffer, "webp")
        : rawBuffer;

      const cleanBaseName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const finalFileName = watermarkApplied
        ? `${cleanBaseName.replace(/\.[^.]+$/, "")}.webp`
        : cleanBaseName;
      const fileKey = `${folder}/${Date.now()}-${finalFileName}`;
      const resolvedMime = watermarkApplied
        ? "image/webp"
        : detectMimeType(file.name, file.type);

      const command = new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: fileKey,
        Body: finalBuffer,
        ContentType: resolvedMime,
        ContentDisposition: "inline",
        ...(watermarkApplied ? { Metadata: { watermarked: "true" } } : {}),
      });

      await r2Client.send(command);
      const publicUrl = R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${fileKey}` : fileKey;

      return NextResponse.json({
        success: true,
        publicUrl,
        fileKey,
      });
    }

    // 4. Генерация presigned URL (если передан JSON)
    const { fileName, fileType, folder: rawFolder = "general" } = await req.json();

    if (!fileName || !fileType) {
      return NextResponse.json({ error: "fileName и fileType обязательны" }, { status: 400 });
    }

    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "general";
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      registerFailedAttempt(`upload:${clientIp}`);
      return NextResponse.json({ error: "Недопустимый формат файла" }, { status: 400 });
    }

    const cleanFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
    const fileKey = `${folder}/${Date.now()}-${cleanFileName}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: fileKey,
      ContentType: fileType,
      ContentDisposition: "inline",
    });

    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 3600 });
    const publicUrl = R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${fileKey}` : fileKey;

    return NextResponse.json({
      success: true,
      uploadUrl,
      publicUrl,
      fileKey,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Ошибка сервера при загрузке";
    console.error("Ошибка загрузки в Cloudflare R2:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
