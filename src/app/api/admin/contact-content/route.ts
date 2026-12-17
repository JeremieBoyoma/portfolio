import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { contactContentSchema } from "@/lib/contact-content";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest) {
  if ((await getSession())?.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = contactContentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les informations de contact." }, { status: 400 });

  try {
    await prisma.settings.upsert({
      where: { key: "contact-content" },
      update: { value: parsed.data },
      create: { key: "contact-content", value: parsed.data },
    });
    return NextResponse.json(parsed.data);
  } catch (error) {
    console.error("Could not save contact content", error);
    return NextResponse.json({ error: "Impossible d’enregistrer les informations de contact." }, { status: 503 });
  }
}
