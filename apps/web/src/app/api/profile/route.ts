import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    displayName?: string;
    suitColor?: string;
    visorTint?: string;
    accentColor?: string;
    badge?: string;
  };

  const hexRegex = /^#[0-9A-Fa-f]{6}$/;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      displayName: body.displayName?.trim().slice(0, 24) || user.displayName,
      suitColor: body.suitColor && hexRegex.test(body.suitColor) ? body.suitColor : user.suitColor,
      visorTint: body.visorTint && hexRegex.test(body.visorTint) ? body.visorTint : user.visorTint,
      accentColor: body.accentColor && hexRegex.test(body.accentColor) ? body.accentColor : user.accentColor,
      badge: body.badge?.trim().slice(0, 12) || user.badge,
    },
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      displayName: updated.displayName,
      customization: {
        suitColor: updated.suitColor,
        visorTint: updated.visorTint,
        accentColor: updated.accentColor,
        badge: updated.badge,
      },
    },
  });
}
