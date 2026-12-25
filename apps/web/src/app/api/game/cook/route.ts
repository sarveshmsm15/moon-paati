import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, safeJson } from "@/lib/security";
import { calculateLevelFromXp, canCookRecipe, RECIPES } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`cook:${user.id}`, 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Slow down in the kitchen!" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await safeJson<{ recipeId?: string }>(req);
  const recipe = RECIPES.find((r) => r.id === body?.recipeId);
  if (!recipe) {
    return NextResponse.json({ error: "Unknown recipe." }, { status: 404 });
  }

  const invMap: Record<string, number> = {};
  for (const row of user.inventory) {
    invMap[row.itemId] = row.quantity;
  }

  const check = canCookRecipe(recipe, invMap);
  if (!check.ok) {
    return NextResponse.json(
      { error: `Missing ingredients: ${check.missing.join(", ")}` },
      { status: 400 }
    );
  }

  const newXp = user.xp + recipe.rewardXp;
  const newLevel = calculateLevelFromXp(newXp);

  try {
    await prisma.$transaction(async (tx) => {
      // Conditional atomic decrement prevents negative inventory under concurrent requests
      for (const [ingId, qty] of Object.entries(recipe.ingredients)) {
        const res = await tx.inventoryItem.updateMany({
          where: { userId: user.id, itemId: ingId, quantity: { gte: qty } },
          data: { quantity: { decrement: qty } },
        });
        if (res.count === 0) {
          throw new Error("INSUFFICIENT_INGREDIENTS");
        }
      }

      await tx.inventoryItem.upsert({
        where: { userId_itemId: { userId: user.id, itemId: recipe.id } },
        update: { quantity: { increment: 1 } },
        create: {
          userId: user.id,
          itemId: recipe.id,
          name: recipe.name,
          category: "dish",
          quantity: 1,
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: {
          xp: newXp,
          level: newLevel,
          lunarCoins: { increment: recipe.rewardCoins },
        },
      });

      await tx.achievementUnlock.upsert({
        where: { userId_achievementId: { userId: user.id, achievementId: "first_lunar_chef" } },
        update: {},
        create: {
          userId: user.id,
          achievementId: "first_lunar_chef",
          title: "Paati's Apprentice Chef",
        },
      });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_INGREDIENTS") {
      return NextResponse.json({ error: "Insufficient ingredients." }, { status: 409 });
    }
    console.error("[cook]", err);
    return NextResponse.json({ error: "Could not complete recipe." }, { status: 500 });
  }

  const updatedUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { inventory: true, achievements: true },
  });

  return NextResponse.json({
    cooked: recipe.name,
    rewardXp: recipe.rewardXp,
    rewardCoins: recipe.rewardCoins,
    xp: updatedUser?.xp,
    level: updatedUser?.level,
    lunarCoins: updatedUser?.lunarCoins,
    inventory: updatedUser?.inventory,
    achievements: updatedUser?.achievements,
  });
}
