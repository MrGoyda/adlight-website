import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Выбираем нераспределенные клики за последние 48 часов
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const clicks = await prisma.leadClick.findMany({
      where: {
        createdAt: { gte: twoDaysAgo },
        status: "PENDING",
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ success: true, clicks });
  } catch (error) {
    console.error("Error fetching recent clicks:", error);
    return NextResponse.json({ error: "Failed to fetch clicks" }, { status: 500 });
  }
}
