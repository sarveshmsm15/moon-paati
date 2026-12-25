import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp, safeJson } from "@/lib/security";
import { DEFAULT_CUSTOMIZATION } from "@moon-paati/game-core";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await safeJson<{
      email?: string;
      username?: string;
      displayName?: string;
      password?: string;
    }>(req);

    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const username = typeof body?.username === "string" ? body.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "") : "";
    const displayName = (typeof body?.displayName === "string" ? body.displayName.trim() : "") || username;
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!username || username.length < 3 || username.length > 20) {
      return NextResponse.json({ error: "Username must be 3-20 alphanumeric characters." }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      return NextResponse.json({ error: "Email or username already registered." }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        email,
        username,
        displayName: displayName!.slice(0, 24),
        passwordHash: hashPassword(password),
        suitColor: DEFAULT_CUSTOMIZATION.suitColor,
        visorTint: DEFAULT_CUSTOMIZATION.visorTint,
        accentColor: DEFAULT_CUSTOMIZATION.accentColor,
        badge: DEFAULT_CUSTOMIZATION.badge,
        missions: {
          create: {
            missionId: "mission_01_first_dosa",
            status: "ACTIVE",
            progressJson: "{}",
          },
        },
      },
    });

    await setSessionCookie(user.id);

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
      },
    });
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
