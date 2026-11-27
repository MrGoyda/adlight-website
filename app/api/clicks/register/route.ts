import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// In-memory rate limiting для защиты от спама кликов
const clickRateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 минута
const MAX_CLICKS_PER_WINDOW = 20;

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const now = Date.now();
    const timestamps = clickRateLimitMap.get(ip) || [];
    const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW);

    if (validTimestamps.length >= MAX_CLICKS_PER_WINDOW) {
      return NextResponse.json(
        { error: "Слишком много запросов. Попробуйте позже." },
        { status: 429 }
      );
    }

    validTimestamps.push(now);
    clickRateLimitMap.set(ip, validTimestamps);

    const body = await request.json();
    const {
      type = "whatsapp",
      pageUrl = "",
      gclid = null,
      yclid = null,
      fbclid = null,
      utmSource = null,
      utmMedium = null,
      utmCampaign = null,
      utmContent = null,
      utmTerm = null,
      yandexClientId = null,
      googleClientId = null,
      fbBrowserId = null,
      deviceType = null,
      browser = null,
      os = null,
      referrerUrl = null,
      timeOnSiteSeconds = null,
      landingPage = null,
    } = body;

    // Генерируем 4-значный короткий уникальный код (например "AD-8492")
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const code = `AD-${randomDigits}`;

    const userAgent = request.headers.get("user-agent") || null;

    // Записываем клик в БД Supabase/Prisma
    const click = await prisma.leadClick.create({
      data: {
        code,
        type,
        pageUrl,
        gclid,
        yclid,
        fbclid,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        yandexClientId,
        googleClientId,
        fbBrowserId,
        deviceType,
        browser,
        os,
        referrerUrl,
        timeOnSiteSeconds,
        landingPage,
        ip,
        userAgent,
      },
    });

    return NextResponse.json({
      success: true,
      code: click.code,
      clickId: click.id,
    });
  } catch (error) {
    console.error("Error registering click:", error);
    // В случае ошибки возвращаем базовый фоллбек-код, чтобы интерфейс не ломался
    const fallbackCode = `AD-${Math.floor(1000 + Math.random() * 9000)}`;
    return NextResponse.json({
      success: false,
      code: fallbackCode,
    });
  }
}
