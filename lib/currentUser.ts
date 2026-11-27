import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { UserProfile, UserRole } from "@prisma/client";

export const SUPERADMIN_EMAILS = [
  "elisey.goyda@gmail.com",
  "daniil@adlight.kz",
];

/**
 * Получение профиля текущего авторизованного пользователя
 * Обернуто в React cache() для дедупликации запросов в рамках одного жизненного цикла RSC
 */
export const getCurrentUserProfile = cache(async (): Promise<UserProfile | null> => {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !user.email) return null;

    const normalizedEmail = user.email.toLowerCase().trim();
    const isSuperAdminEmail = SUPERADMIN_EMAILS.includes(normalizedEmail);

    let profile = await prisma.userProfile.findUnique({
      where: { email: normalizedEmail },
    });

    if (!profile) {
      profile = await prisma.userProfile.create({
        data: {
          id: user.id,
          email: normalizedEmail,
          name: isSuperAdminEmail 
            ? (normalizedEmail.includes("elisey") ? "Елисей" : "Даниил") 
            : (user.user_metadata?.full_name || "Сотрудник"),
          role: isSuperAdminEmail ? UserRole.SUPERADMIN : UserRole.MANAGER,
          isActive: true,
          color: isSuperAdminEmail 
            ? (normalizedEmail.includes("elisey") ? "#ea580c" : "#2563eb") 
            : "#64748b",
        },
      });
    } else if (isSuperAdminEmail && profile.role !== UserRole.SUPERADMIN) {
      profile = await prisma.userProfile.update({
        where: { id: profile.id },
        data: { role: UserRole.SUPERADMIN },
      });
    }

    return profile;
  } catch (error) {
    console.error("[getCurrentUserProfile] Error:", error);
    return null;
  }
});

/**
 * Проверка прав доступа для действий в админ-панели
 */
export async function requireUserWithRole(allowedRoles: UserRole[]): Promise<UserProfile> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error("Требуется авторизация");
  }

  if (!profile.isActive) {
    throw new Error("Ваш аккаунт деактивирован. Обратитесь к администратору");
  }

  // Суперпользователь имеет доступ абсолютно ко всему
  if (profile.role === UserRole.SUPERADMIN) {
    return profile;
  }

  if (!allowedRoles.includes(profile.role)) {
    throw new Error("Недостаточно прав доступа");
  }

  return profile;
}

/**
 * Проверка активного пользователя (любая роль)
 */
export async function requireActiveUser(): Promise<UserProfile> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error("Требуется авторизация");
  }

  if (!profile.isActive) {
    throw new Error("Ваш аккаунт деактивирован. Обратитесь к администратору");
  }

  return profile;
}
