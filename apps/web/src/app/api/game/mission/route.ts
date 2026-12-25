import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, safeJson } from "@/lib/security";
import { calculateLevelFromXp, MISSIONS } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`mission:${user.id}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many mission requests." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await safeJson<{ missionId?: string; isDuo?: boolean }>(req);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.isDuo) {
    // Idempotent reward grant prevents unlimited XP/coin farming via repeated POST { isDuo: true }
    const duoMissionId = "mission_duo_co_op";
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.missionProgress.findUnique({
        where: { userId_missionId: { userId: user.id, missionId: duoMissionId } },
      });
      if (existing?.status === "COMPLETED") {
        return { alreadyCompleted: true, xp: user.xp, level: user.level, lunarCoins: user.lunarCoins };
      }
      await tx.missionProgress.upsert({
        where: { userId_missionId: { userId: user.id, missionId: duoMissionId } },
        update: { status: "COMPLETED", completedAt: new Date() },
        create: {
          userId: user.id,
          missionId: duoMissionId,
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
      const newXp = user.xp + 300;
      const newLevel = calculateLevelFromXp(newXp);
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          xp: newXp,
          level: newLevel,
          lunarCoins: { increment: 125 },
        },
      });
      await tx.achievementUnlock.upsert({
        where: { userId_achievementId: { userId: user.id, achievementId: "duo_lunar_team" } },
        update: {},
        create: {
          userId: user.id,
          achievementId: "duo_lunar_team",
          title: "Zero-G Kitchen Duo",
        },
      });
      return { alreadyCompleted: false, xp: updated.xp, level: updated.level, lunarCoins: updated.lunarCoins };
    });
    return NextResponse.json(result);
  }

  const mission = MISSIONS.find((m) => m.id === body.missionId);
  if (!mission) {
    return NextResponse.json({ error: "Mission not found." }, { status: 404 });
  }

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.missionProgress.findUnique({
      where: { userId_missionId: { userId: user.id, missionId: mission.id } },
    });
    if (existing?.status === "COMPLETED") {
      return { alreadyCompleted: true, xp: user.xp, level: user.level, lunarCoins: user.lunarCoins };
    }

    const newXp = user.xp + mission.rewardXp;
    const newLevel = calculateLevelFromXp(newXp);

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

    const updated = await tx.user.update({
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

    return {
      completed: mission.id,
      rewardXp: mission.rewardXp,
      rewardCoins: mission.rewardCoins,
      xp: updated.xp,
      level: updated.level,
      lunarCoins: updated.lunarCoins,
    };
  });

  return NextResponse.json(result);
}
