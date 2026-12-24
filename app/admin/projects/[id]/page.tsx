import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getCurrentUserProfile } from "@/lib/currentUser";
import ProjectDetailPage from "./_components/ProjectDetailPage";

export const revalidate = 0;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;

  const currentUser = await getCurrentUserProfile();
  const canSeeFinance =
    currentUser?.role === UserRole.SUPERADMIN ||
    currentUser?.role === UserRole.ADMIN ||
    currentUser?.role === UserRole.MANAGER;

  const [project, financeAccounts] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      include: {
        company: {
          include: {
            contacts: true,
          },
        },
        client: true,
        leads: {
          include: {
            files: true,
            estimate: {
              include: {
                items: true,
              },
            },
            activities: {
              orderBy: { createdAt: "desc" },
            },
            tasks: {
              include: {
                subtasks: {
                  orderBy: { order: "asc" },
                },
              },
              orderBy: { createdAt: "desc" },
            },
            ...(canSeeFinance
              ? {
                  transactions: {
                    orderBy: { transactionDate: "desc" },
                    include: {
                      category: { select: { name: true } },
                      account: { select: { name: true } },
                    },
                  },
                }
              : {}),
          },
          orderBy: { createdAt: "desc" },
        },
        files: {
          orderBy: { createdAt: "desc" },
        },
        tasks: {
          include: {
            subtasks: {
              orderBy: { order: "asc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    canSeeFinance
      ? prisma.financeAccount.findMany({
          where: { isArchived: false },
          orderBy: [{ isDefault: "desc" }, { name: "asc" }],
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <ProjectDetailPage
        project={JSON.parse(JSON.stringify(project))}
        canSeeFinance={canSeeFinance}
        financeAccounts={JSON.parse(JSON.stringify(financeAccounts))}
      />
    </div>
  );
}
