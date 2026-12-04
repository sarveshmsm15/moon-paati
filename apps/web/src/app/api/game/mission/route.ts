import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateLevelFromXp, MISSIONS } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { missionId?: string; isDuo?: boolean };
  const missionId = body.missionId;

  if (body.isDuo) {
    const newXp = user.xp + 300;
    const newLevel = calculateLevelFromXp(newXp);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        xp: newXp,
        level: newLevel,
        lunarCoins: { increment: 125 },
      },
    });
    await prisma.achievementUnlock.upsert({
      where: { userId_achievementId: { userId: user.id, achievementId: "duo_lunar_team" } },
      update: {},
      create: {
        userId: user.id,
        achievementId: "duo_lunar_team",
        title: "Zero-G Kitchen Duo",
      },
    });
    return NextResponse.json({ xp: updated.xp, level: updated.level, lunarCoins: updated.lunarCoins });
  }

  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) {
    return NextResponse.json({ error: "Mission not found." }, { status: 404 });
  }

  const existing = await prisma.missionProgress.findUnique({
    where: { userId_missionId: { userId: user.id, missionId: mission.id } },
  });

  if (existing?.status === "COMPLETED") {
    return NextResponse.json({ alreadyCompleted: true, xp: user.xp, level: user.level, lunarCoins: user.lunarCoins });
  }

  const newXp = user.xp + mission.rewardXp;
  const newLevel = calculateLevelFromXp(newXp);

  await prisma.$transaction(async (tx) => {
    await tx.missionProgress.upsert({
      where: { userId_missionId: { userId: user.id, missionId: mission.id } },
      update: { status: "COMPLETED", completedAt: new Date() },
      create: {
        userId: user.id,
        missionId: mission.id,
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    await tx.user.update({
      where: { id: user.id },
      data: {
        xp: newXp,
        level: newLevel,
        lunarCoins: { increment: mission.rewardCoins },
      },
    });

    await tx.achievementUnlock.upsert({
      where: { userId_achievementId: { userId: user.id, achievementId: `ach_${mission.id}` } },
      update: {},
      create: {
        userId: user.id,
        achievementId: `ach_${mission.id}`,
        title: `Completed: ${mission.title}`,
      },
    });
  });

  return NextResponse.json({
    completed: mission.id,
    rewardXp: mission.rewardXp,
    rewardCoins: mission.rewardCoins,
    xp: newXp,
    level: newLevel,
    lunarCoins: user.lunarCoins + mission.rewardCoins,
  });
}
