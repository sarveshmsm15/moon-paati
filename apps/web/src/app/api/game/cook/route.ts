import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateLevelFromXp, canCookRecipe, RECIPES } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { recipeId?: string };
  const recipe = RECIPES.find((r) => r.id === body.recipeId);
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

  await prisma.$transaction(async (tx) => {
    for (const [ingId, qty] of Object.entries(recipe.ingredients)) {
      await tx.inventoryItem.update({
        where: { userId_itemId: { userId: user.id, itemId: ingId } },
        data: { quantity: { decrement: qty } },
      });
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
