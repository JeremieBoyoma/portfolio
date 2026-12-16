import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const settingKey = "site-accent";
const accentSchema = z.enum(["red", "gold", "blue", "purple"]);
const updateSchema = z.object({ accent: accentSchema });

export async function GET() {
  try {
    const setting = await prisma.settings.findUnique({ where: { key: settingKey } });
    const parsed = accentSchema.safeParse(setting ? setting.value : "red");
    if (!parsed.success) {
      console.error("Stored site accent setting is invalid", parsed.error);
      return NextResponse.json({ error: "Le réglage de couleur du site est invalide." }, { status: 500 });
    }
    return NextResponse.json({ accent: parsed.data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not read the site accent setting", error);
    return NextResponse.json({ error: "Impossible de charger la couleur du site." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getSession();
  if (session?.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "La couleur sélectionnée n'est pas valide." }, { status: 400 });
  }

  try {
    await prisma.settings.upsert({
      where: { key: settingKey },
      update: { value: parsed.data.accent },
      create: { key: settingKey, value: parsed.data.accent },
    });
    return NextResponse.json({ accent: parsed.data.accent });
  } catch (error) {
    console.error("Could not save the site accent setting", error);
    return NextResponse.json({ error: "Impossible d'enregistrer la couleur du site." }, { status: 503 });
  }
}
