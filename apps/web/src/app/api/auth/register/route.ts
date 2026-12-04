import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { DEFAULT_CUSTOMIZATION } from "@moon-paati/game-core";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      username?: string;
      displayName?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const username = body.username?.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    const displayName = body.displayName?.trim() || username;
    const password = body.password;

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
