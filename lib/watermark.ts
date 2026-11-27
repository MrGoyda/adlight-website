import path from "path";
import fs from "fs/promises";
import sharp from "sharp";

export const WATERMARK_FOLDERS = new Set(["portfolio", "reviews"]);
export const WATERMARKABLE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

export type WatermarkOutputFormat = "webp" | "jpeg" | "png";

const LOGO_PATH = path.join(process.cwd(), "public", "adlight-logo-full.webp");
let cachedLogoBuffer: Buffer | null = null;

async function getLogoBuffer(): Promise<Buffer> {
  if (!cachedLogoBuffer) {
    cachedLogoBuffer = await fs.readFile(LOGO_PATH);
  }
  return cachedLogoBuffer;
}

export function shouldWatermarkUpload(
  folder: string,
  fileName: string,
  skipWatermark = false
): boolean {
  if (skipWatermark || !WATERMARK_FOLDERS.has(folder)) {
    return false;
  }
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  return WATERMARKABLE_EXTENSIONS.has(ext);
}

export function resolveOutputFormatFromKey(key: string): WatermarkOutputFormat {
  const ext = key.split(".").pop()?.toLowerCase() || "";
  if (ext === "jpg" || ext === "jpeg") return "jpeg";
  if (ext === "png") return "png";
  return "webp";
}

/**
 * Накладывает полупрозрачный логотип ADLight в правый верхний угол изображения.
 * Автоматически корректирует EXIF-ориентацию перед расчетом координат.
 */
export async function applyAdlightWatermark(
  imageBuffer: Buffer,
  outputFormat: WatermarkOutputFormat = "webp"
): Promise<Buffer> {
  const orientedPipeline = sharp(imageBuffer).rotate();
  const orientedBuffer = await orientedPipeline.toBuffer();
  const metadata = await sharp(orientedBuffer).metadata();

  const width = metadata.width;
  const height = metadata.height;

  if (!width || !height) {
    return imageBuffer;
  }

  // Размер логотипа: ~16% от ширины фото, но в разумных границах (96..240px)
  const targetLogoWidth = Math.min(
    Math.round(Math.min(Math.max(width * 0.16, 96), 240)),
    Math.max(48, Math.floor(width * 0.4))
  );
  const padding = Math.round(Math.max(width * 0.025, 14));

  const logoSource = await getLogoBuffer();
  const { data: logoRaw, info: logoInfo } = await sharp(logoSource)
    .resize({ width: targetLogoWidth, withoutEnlargement: false })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Смягчаем прозрачность до ~84%, чтобы вотермарка выглядела аккуратно
  for (let i = 3; i < logoRaw.length; i += 4) {
    logoRaw[i] = Math.round(logoRaw[i] * 0.84);
  }

  const watermarkPng = await sharp(logoRaw, {
    raw: {
      width: logoInfo.width,
      height: logoInfo.height,
      channels: 4,
    },
  })
    .png()
    .toBuffer();

  const left = Math.max(0, width - logoInfo.width - padding);
  const top = Math.min(padding, Math.max(0, height - logoInfo.height));

  let composited = sharp(orientedBuffer).composite([
    {
      input: watermarkPng,
      left,
      top,
    },
  ]);

  if (outputFormat === "jpeg") {
    composited = composited.jpeg({ quality: 88, mozjpeg: true });
  } else if (outputFormat === "png") {
    composited = composited.png({ compressionLevel: 9 });
  } else {
    composited = composited.webp({ quality: 88 });
  }

  return composited.toBuffer();
}
