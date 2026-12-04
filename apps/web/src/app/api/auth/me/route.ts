import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      xp: user.xp,
      level: user.level,
      lunarCoins: user.lunarCoins,
      customization: {
        suitColor: user.suitColor,
        visorTint: user.visorTint,
        accentColor: user.accentColor,
        badge: user.badge,
      },
      inventory: user.inventory,
      missions: user.missions,
      achievements: user.achievements,
    },
  });
}
