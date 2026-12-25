import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, safeJson } from "@/lib/security";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`profile:${user.id}`, 15, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many profile updates." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await safeJson<{
    displayName?: string;
    suitColor?: string;
    visorTint?: string;
    accentColor?: string;
    badge?: string;
  }>(req);

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const hexRegex = /^#[0-9A-Fa-f]{6}$/;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      displayName: (typeof body.displayName === "string" ? body.displayName.trim().slice(0, 24) : "") || user.displayName,
      suitColor: typeof body.suitColor === "string" && hexRegex.test(body.suitColor) ? body.suitColor : user.suitColor,
      visorTint: typeof body.visorTint === "string" && hexRegex.test(body.visorTint) ? body.visorTint : user.visorTint,
      accentColor: typeof body.accentColor === "string" && hexRegex.test(body.accentColor) ? body.accentColor : user.accentColor,
      badge: (typeof body.badge === "string" ? body.badge.trim().slice(0, 12) : "") || user.badge,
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
