import { NextResponse } from "next/server";
import { getCurrentUserProfile } from "@/lib/currentUser";
import { UserRole } from "@prisma/client";

export async function GET() {
  const user = await getCurrentUserProfile();
  if (!user || user.role !== UserRole.SUPERADMIN) {
    return NextResponse.json({ error: "Доступ запрещен. Только для учредителей." }, { status: 403 });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const webhookUrl = "https://adlight.kz/api/telegram/webhook";

  if (!botToken) {
    return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN missing" }, { status: 500 });
  }

  try {
    let telegramApiUrl = `https://api.telegram.org/bot${botToken}/setWebhook?url=${encodeURIComponent(webhookUrl)}`;
    if (webhookSecret) {
      telegramApiUrl += `&secret_token=${encodeURIComponent(webhookSecret)}`;
    }

    const res = await fetch(telegramApiUrl);
    const data = await res.json();

    return NextResponse.json({
      success: data.ok,
      telegramResponse: data,
      webhookUrl,
      hasSecretConfigured: Boolean(webhookSecret),
    });
  } catch (error) {
    console.error("Error setting Telegram webhook:", error);
    return NextResponse.json({ error: "Failed to set webhook" }, { status: 500 });
  }
}
