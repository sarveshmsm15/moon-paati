import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, clampInt, safeJson } from "@/lib/security";
import { calculateLevelFromXp } from "@moon-paati/game-core";

const ALLOWED_GAMES = new Set([
  "ingredient_crush",
  "spice_sorting",
  "ingredient_memory",
  "zero_g_kitchen",
]);

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`minigame:${user.id}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many score submissions. Please wait." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await safeJson<{ gameId?: string; score?: number }>(req);
  if (!body?.gameId || !ALLOWED_GAMES.has(body.gameId)) {
    return NextResponse.json({ error: "Invalid mini-game." }, { status: 400 });
  }

  const score = clampInt(body.score, 0, 5000, 0);
  const rewardXp = Math.min(Math.floor(score / 5), 150);
  const rewardCoins = Math.min(Math.floor(score / 15), 60);
  const newXp = user.xp + rewardXp;
  const newLevel = calculateLevelFromXp(newXp);

  await prisma.$transaction([
    prisma.miniGameScore.create({
      data: { userId: user.id, gameId: body.gameId, score },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        xp: newXp,
        level: newLevel,
        lunarCoins: { increment: rewardCoins },
      },
    }),
  ]);

  return NextResponse.json({
    score,
    rewardXp,
    rewardCoins,
    xp: newXp,
    level: newLevel,
    lunarCoins: user.lunarCoins + rewardCoins,
  });
}
