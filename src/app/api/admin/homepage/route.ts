import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { homepageContentSchema } from "@/lib/homepage-content";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest) {
  if ((await getSession())?.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = homepageContentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les textes, les chiffres et le format de l’image." }, { status: 400 });

  try {
    await prisma.settings.upsert({
      where: { key: "homepage-content" },
      update: { value: parsed.data },
      create: { key: "homepage-content", value: parsed.data },
    });
    return NextResponse.json(parsed.data);
  } catch (error) {
    console.error("Could not save homepage content", error);
    return NextResponse.json({ error: "Impossible d’enregistrer le contenu de l’accueil." }, { status: 503 });
  }
}
