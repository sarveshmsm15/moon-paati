import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, clampInt, safeJson } from "@/lib/security";
import { INGREDIENT_CATALOG } from "@moon-paati/game-core";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`collect:${user.id}`, 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Collecting too fast! Please slow down." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await safeJson<{ itemId?: string; amount?: number }>(req);
  const itemId = typeof body?.itemId === "string" ? body.itemId : "";
  const amount = clampInt(body?.amount, 1, 3, 1);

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
