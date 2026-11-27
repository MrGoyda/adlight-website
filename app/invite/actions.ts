"use server";

import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import { checkRateLimit, registerFailedAttempt, resetRateLimit } from "@/lib/rateLimit";

export async function validateInviteToken(token: string) {
  try {
    if (!token) return { valid: false, error: "Токен приглашения отсутствует" };

    const headerList = await headers();
    const clientIp = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateLimitKey = `invite-token:${clientIp}`;

    const rateCheck = checkRateLimit(rateLimitKey);
    if (!rateCheck.success) {
      return { valid: false, error: rateCheck.error };
    }

    const invite = await prisma.teamInvite.findUnique({
      where: { token },
      include: {
        createdBy: { select: { name: true } },
      },
    });

    if (!invite) {
      registerFailedAttempt(rateLimitKey);
      return { valid: false, error: "Приглашение не найдено или ссылка недействительна" };
    }

    if (invite.isUsed) {
      return { valid: false, error: "Это приглашение уже было использовано" };
    }

    if (new Date() > invite.expiresAt) {
      return { valid: false, error: "Срок действия приглашения истек" };
    }

    resetRateLimit(rateLimitKey);

    return {
      valid: true,
      data: {
        id: invite.id,
        email: invite.email,
        name: invite.name,
        role: invite.role,
        inviterName: invite.createdBy?.name || "Администратор",
      },
    };
  } catch (error) {
    console.error("[Invite] Validate error:", error);
    return { valid: false, error: "Ошибка при проверке приглашения" };
  }
}

export async function acceptInviteAndRegister(formData: {
  token: string;
  password: string;
}) {
  try {
    const { token, password } = formData;
    if (!token || !password || password.length < 6) {
      return { success: false, error: "Пароль должен содержать не менее 6 символов" };
    }

    const headerList = await headers();
    const clientIp = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateLimitKey = `invite-register:${clientIp}`;

    const rateCheck = checkRateLimit(rateLimitKey);
    if (!rateCheck.success) {
      return { success: false, error: rateCheck.error };
    }

    const invite = await prisma.teamInvite.findUnique({
      where: { token },
    });

    if (!invite || invite.isUsed || new Date() > invite.expiresAt) {
      registerFailedAttempt(rateLimitKey);
      return { success: false, error: "Приглашение недействительно или срок истек" };
    }

    const supabase = await createClient();

    // 1. Регистрация в Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: invite.email,
      password,
      options: {
        data: {
          full_name: invite.name,
          phone: invite.phone,
        },
      },
    });

    if (authError) {
      // Если пользователь уже зарегистрирован в Auth, пробуем авторизовать
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: invite.email,
        password,
      });
      if (signInError) {
        registerFailedAttempt(rateLimitKey);
        return { success: false, error: authError.message || "Не удалось создать учетную запись" };
      }
    }

    const userId = authData?.user?.id;

    // 2. Атомарное создание профиля и сгорание инвайта (защита от race condition)
    await prisma.$transaction(async (tx) => {
      // Атомарно помечаем инвайт как использованный с проверкой isUsed = false
      const updated = await tx.teamInvite.updateMany({
        where: { id: invite.id, isUsed: false },
        data: {
          isUsed: true,
          usedAt: new Date(),
        },
      });

      if (updated.count === 0) {
        throw new Error("Приглашение уже было использовано");
      }

      await tx.userProfile.upsert({
        where: { email: invite.email },
        update: {
          id: userId || undefined,
          name: invite.name,
          phone: invite.phone,
          role: invite.role,
          isActive: true,
        },
        create: {
          id: userId || undefined,
          email: invite.email,
          name: invite.name,
          phone: invite.phone,
          role: invite.role,
          isActive: true,
        },
      });
    });

    resetRateLimit(rateLimitKey);
    return { success: true };
  } catch (error) {
    console.error("[Invite] Accept error:", error);
    const message = error instanceof Error ? error.message : "Не удалось активировать приглашение";
    return { success: false, error: message };
  }
}
