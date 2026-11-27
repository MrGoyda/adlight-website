import { prisma } from "@/lib/prisma";
import { requireUserWithRole } from "@/lib/currentUser";
import { UserRole } from "@prisma/client";
import PortfolioAdminClient from "./_components/PortfolioAdminClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminPortfolioPage() {
  await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.MANAGER]);

  const items = await prisma.portfolioItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
  });

  return (
    <div className="w-full space-y-6">
      <PortfolioAdminClient initialItems={JSON.parse(JSON.stringify(items))} />
    </div>
  );
}
