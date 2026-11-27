import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import {
  WATERMARKABLE_EXTENSIONS,
  applyAdlightWatermark,
  resolveOutputFormatFromKey,
} from "../lib/watermark";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || "";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || "";
const bucketName = process.env.R2_BUCKET_NAME?.trim() || "adlight";

if (!accountId || !accessKeyId || !secretAccessKey) {
  console.error("Ошибка: не заданы переменные Cloudflare R2 в .env.local");
  process.exit(1);
}

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

const PREFIXES = ["portfolio/", "reviews/"];
const isDryRun = process.argv.includes("--dry-run");

function getContentType(format: "webp" | "jpeg" | "png"): string {
  if (format === "jpeg") return "image/jpeg";
  if (format === "png") return "image/png";
  return "image/webp";
}

async function streamToBuffer(body: unknown): Promise<Buffer> {
  if (!body) throw new Error("Пустое тело ответа R2");
  if (
    typeof body === "object" &&
    body !== null &&
    "transformToByteArray" in body &&
    typeof (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray === "function"
  ) {
    const bytes = await (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray();
    return Buffer.from(bytes);
  }

  const chunks: Buffer[] = [];
  for await (const chunk of body as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function processPrefix(prefix: string) {
  let continuationToken: string | undefined;
  let processed = 0;
  let skippedWatermarked = 0;
  let skippedNonImage = 0;
  let errors = 0;

  do {
    const listRes = await r2.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );

    const objects = listRes.Contents || [];
    for (const item of objects) {
      const key = item.Key;
      if (!key || key.endsWith("/")) continue;

      const ext = key.split(".").pop()?.toLowerCase() || "";
      if (!WATERMARKABLE_EXTENSIONS.has(ext)) {
        skippedNonImage++;
        console.log(`⏭️  [пропуск, не фото] ${key}`);
        continue;
      }

      try {
        const getRes = await r2.send(
          new GetObjectCommand({
            Bucket: bucketName,
            Key: key,
          })
        );

        if (getRes.Metadata?.watermarked === "true") {
          skippedWatermarked++;
          console.log(`✅ [уже с лого] ${key}`);
          continue;
        }

        const originalBuffer = await streamToBuffer(getRes.Body);
        const outputFormat = resolveOutputFormatFromKey(key);
        const watermarkedBuffer = await applyAdlightWatermark(originalBuffer, outputFormat);

        if (isDryRun) {
          console.log(`🧪 [dry-run] ${key} (${originalBuffer.length} -> ${watermarkedBuffer.length} bytes)`);
        } else {
          await r2.send(
            new PutObjectCommand({
              Bucket: bucketName,
              Key: key,
              Body: watermarkedBuffer,
              ContentType: getContentType(outputFormat),
              ContentDisposition: "inline",
              Metadata: {
                ...getRes.Metadata,
                watermarked: "true",
              },
            })
          );
          console.log(`🏷️  [готово] ${key} (${originalBuffer.length} -> ${watermarkedBuffer.length} bytes)`);
        }

        processed++;
      } catch (err) {
        errors++;
        console.error(`❌ [ошибка] ${key}:`, err);
      }
    }

    continuationToken = listRes.IsTruncated ? listRes.NextContinuationToken : undefined;
  } while (continuationToken);

  return { prefix, processed, skippedWatermarked, skippedNonImage, errors };
}

async function main() {
  console.log(
    isDryRun
      ? "🧪 Запуск в режиме dry-run (без перезаписи R2)..."
      : "🚀 Запуск наложения вотермарки на существующие фото в R2..."
  );

  for (const prefix of PREFIXES) {
    const stats = await processPrefix(prefix);
    console.log(
      `\n📊 Итог по ${stats.prefix}: обработано=${stats.processed}, уже с лого=${stats.skippedWatermarked}, пропущено (не фото)=${stats.skippedNonImage}, ошибок=${stats.errors}\n`
    );
  }
}

main().catch((err) => {
  console.error("Критическая ошибка скрипта:", err);
  process.exit(1);
});
