"use server";

import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import { getCurrentUserProfile, SUPERADMIN_EMAILS } from "@/lib/currentUser";
import { revalidatePath } from "next/cache";
import crypto from "crypto";

export interface TeamMemberItem {
  id: string;
  createdAt: Date;
  email: string;
  name: string;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  color: string | null;
  isActive: boolean;
  assignedTasksCount: number;
  managedLeadsCount: number;
}

export interface TeamInviteItem {
  id: string;
  createdAt: Date;
  expiresAt: Date;
  token: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  isUsed: boolean;
  creatorName?: string | null;
}

/**
 * Получение данных страницы команды
 */
export async function getTeamData() {
  try {
    const currentUser = await getCurrentUserProfile();

    const [users, invites] = await Promise.all([
      prisma.userProfile.findMany({
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          createdAt: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          avatarUrl: true,
          color: true,
          isActive: true,
          _count: {
            select: {
              assignedTasks: { where: { status: { not: "DONE" } } },
              managedLeads: { where: { deletedAt: null } },
            },
          },
        },
      }),
      prisma.teamInvite.findMany({
        where: {
          isUsed: false,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
        include: {
          createdBy: { select: { name: true } },
        },
      }),
    ]);

    const formattedUsers: TeamMemberItem[] = users.map((u) => ({
      id: u.id,
      createdAt: u.createdAt,
      email: u.email,
      name: u.name,
      role: u.role,
      phone: u.phone,
      avatarUrl: u.avatarUrl,
      color: u.color,
      isActive: u.isActive,
      assignedTasksCount: u._count.assignedTasks,
      managedLeadsCount: u._count.managedLeads,
    }));

    const formattedInvites: TeamInviteItem[] = invites.map((inv) => ({
      id: inv.id,
      createdAt: inv.createdAt,
      expiresAt: inv.expiresAt,
      token: inv.token,
      email: inv.email,
      name: inv.name,
      phone: inv.phone,
      role: inv.role,
      isUsed: inv.isUsed,
      creatorName: inv.createdBy?.name,
    }));

    return {
      success: true,
      data: {
        members: formattedUsers,
        invites: formattedInvites,
        currentUser,
        isSuperAdmin: currentUser?.role === UserRole.SUPERADMIN,
      },
    };
  } catch (error) {
    console.error("[Team] Failed to get team data:", error);
    return { success: false, error: "Не удалось загрузить состав команды" };
  }
}

/**
 * Создание приглашения для нового сотрудника
 */
export async function createTeamInvite(data: {
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
}) {
  try {
    const currentUser = await getCurrentUserProfile();
    if (!currentUser || (currentUser.role !== UserRole.SUPERADMIN && currentUser.role !== UserRole.ADMIN)) {
      return { success: false, error: "Только администраторы могут приглашать сотрудников" };
    }

    const email = data.email.toLowerCase().trim();
    const name = data.name.trim();

    if (!email || !name) {
      return { success: false, error: "Укажите имя и email сотрудника" };
    }

    // Проверяем, существует ли уже пользователь
    const existingUser = await prisma.userProfile.findUnique({
      where: { email },
    });
    if (existingUser) {
      return { success: false, error: "Пользователь с таким email уже зарегистрирован в системе" };
    }

    // Генерируем криптостойкий токен инвайта
    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000); // 7 дней

    const invite = await prisma.teamInvite.create({
      data: {
        token,
        email,
        name,
        phone: data.phone?.trim() || null,
        role: data.role,
        expiresAt,
        createdById: currentUser.id,
      },
      select: {
        id: true,
        token: true,
        email: true,
        name: true,
        role: true,
      },
    });

    revalidatePath("/admin/team");
    return { success: true, data: invite };
  } catch (error) {
    console.error("[Team] Failed to create invite:", error);
    return { success: false, error: "Не удалось создать приглашение" };
  }
}

/**
 * Отзыв / Удаление инвайта
 */
export async function revokeTeamInvite(inviteId: string) {
  try {
    const currentUser = await getCurrentUserProfile();
    if (!currentUser || (currentUser.role !== UserRole.SUPERADMIN && currentUser.role !== UserRole.ADMIN)) {
      return { success: false, error: "Недостаточно прав" };
    }

    await prisma.teamInvite.delete({
      where: { id: inviteId },
    });

    revalidatePath("/admin/team");
    return { success: true };
  } catch (error) {
    console.error("[Team] Failed to revoke invite:", error);
    return { success: false, error: "Не удалось отозвать приглашение" };
  }
}

/**
 * Смена роли сотрудника (только для SUPERADMIN)
 */
export async function updateMemberRole(userId: string, newRole: UserRole) {
  try {
    const currentUser = await getCurrentUserProfile();
    if (!currentUser || currentUser.role !== UserRole.SUPERADMIN) {
      return { success: false, error: "Только учредители могут изменять роли сотрудников" };
    }

    const targetUser = await prisma.userProfile.findUnique({
      where: { id: userId },
    });
    if (!targetUser) return { success: false, error: "Сотрудник не найден" };

    if (SUPERADMIN_EMAILS.includes(targetUser.email.toLowerCase())) {
      return { success: false, error: "Роль учредителя не может быть изменена" };
    }

    await prisma.userProfile.update({
      where: { id: userId },
      data: { role: newRole },
    });

    revalidatePath("/admin/team");
    return { success: true };
  } catch (error) {
    console.error("[Team] Failed to update role:", error);
    return { success: false, error: "Не удалось обновить роль" };
  }
}

/**
 * Включение / Выключение активности сотрудника
 */
export async function toggleMemberActive(userId: string, isActive: boolean) {
  try {
    const currentUser = await getCurrentUserProfile();
    if (!currentUser || currentUser.role !== UserRole.SUPERADMIN) {
      return { success: false, error: "Только учредители могут управлять активностью аккаунтов" };
    }

    const targetUser = await prisma.userProfile.findUnique({
      where: { id: userId },
    });
    if (!targetUser) return { success: false, error: "Сотрудник не найден" };

    if (SUPERADMIN_EMAILS.includes(targetUser.email.toLowerCase())) {
      return { success: false, error: "Нельзя деактивировать аккаунт учредителя" };
    }

    await prisma.userProfile.update({
      where: { id: userId },
      data: { isActive },
    });

    revalidatePath("/admin/team");
    return { success: true };
  } catch (error) {
    console.error("[Team] Failed to toggle member active:", error);
    return { success: false, error: "Не удалось обновить статус аккаунта" };
  }
}
