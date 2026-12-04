import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const topPlayers = await prisma.user.findMany({
    orderBy: [{ xp: "desc" }],
    take: 15,
    select: {
      id: true,
      displayName: true,
      level: true,
      xp: true,
      badge: true,
    },
  });

  return NextResponse.json({ leaderboard: topPlayers });
}
