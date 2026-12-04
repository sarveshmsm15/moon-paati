import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { INGREDIENT_CATALOG } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { itemId?: string; amount?: number };
  const itemId = body.itemId;
  const amount = Math.min(Math.max(Number(body.amount ?? 1), 1), 3);

  if (!itemId || !INGREDIENT_CATALOG[itemId]) {
    return NextResponse.json({ error: "Invalid ingredient ID." }, { status: 400 });
  }

  const meta = INGREDIENT_CATALOG[itemId];

  const item = await prisma.inventoryItem.upsert({
    where: { userId_itemId: { userId: user.id, itemId } },
    update: { quantity: { increment: amount } },
    create: {
      userId: user.id,
      itemId,
      name: meta.name,
      category: "ingredient",
      quantity: amount,
    },
  });

  return NextResponse.json({ item });
}
