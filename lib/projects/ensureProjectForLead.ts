import { prisma } from "@/lib/prisma";
import { ProjectStatus } from "@prisma/client";

export interface EnsureProjectResult {
  projectId: string;
  title: string;
  created: boolean;
}

/**
 * Создаёт Проект для заявки (если его ещё нет) и связывает с ним файлы и задачи лида.
 */
export async function ensureProjectForLead(
  leadId: string,
  options?: { title?: string; author?: string }
): Promise<EnsureProjectResult> {
  return prisma.$transaction(async (tx) => {
    const lead = await tx.lead.findUnique({
      where: { id: leadId },
      select: {
        id: true,
        name: true,
        address: true,
        twoGisUrl: true,
        deadline: true,
        revenue: true,
        offeredPrice: true,
        comment: true,
        message: true,
        companyId: true,
        clientId: true,
        projectId: true,
        project: {
          select: { id: true, title: true },
        },
      },
    });

    if (!lead) {
      throw new Error("Заявка не найдена");
    }

    if (lead.projectId && lead.project) {
      return {
        projectId: lead.project.id,
        title: lead.project.title,
        created: false,
      };
    }

    const title =
      options?.title?.trim() ||
      (lead.address ? `${lead.name} — ${lead.address}` : lead.name);

    const budget = lead.revenue > 0 ? lead.revenue : lead.offeredPrice || 0;

    const project = await tx.project.create({
      data: {
        title,
        status: ProjectStatus.IN_PROGRESS,
        budget,
        notes: lead.comment || lead.message || null,
        address: lead.address || null,
        twoGisUrl: lead.twoGisUrl || null,
        deadline: lead.deadline || null,
        companyId: lead.companyId || null,
        clientId: lead.clientId || null,
      },
    });

    await tx.lead.update({
      where: { id: lead.id },
      data: { projectId: project.id },
    });

    await tx.leadFile.updateMany({
      where: { leadId: lead.id, projectId: null },
      data: { projectId: project.id },
    });

    await tx.crmTask.updateMany({
      where: { leadId: lead.id, projectId: null },
      data: { projectId: project.id },
    });

    await tx.leadActivity.create({
      data: {
        leadId: lead.id,
        projectId: project.id,
        type: "NOTE",
        text: `Создан проект «${project.title}»`,
        author: options?.author || "Система",
      },
    });

    return {
      projectId: project.id,
      title: project.title,
      created: true,
    };
  });
}
