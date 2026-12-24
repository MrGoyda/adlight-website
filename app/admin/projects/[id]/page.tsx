import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProjectDetailPage from "./_components/ProjectDetailPage";

export const revalidate = 0;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;

  const project = await prisma.project.findUnique({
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
          transactions: {
            orderBy: { transactionDate: "desc" },
            include: {
              category: { select: { name: true } },
              account: { select: { name: true } },
            },
          },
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
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <ProjectDetailPage project={JSON.parse(JSON.stringify(project))} />
    </div>
  );
}
