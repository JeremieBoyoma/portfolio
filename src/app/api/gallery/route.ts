import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.galleryItem.findMany({
      where: { domain: { is: { visible: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(items, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load gallery items", error);
    return NextResponse.json({ error: "Impossible de charger la galerie." }, { status: 503 });
  }
}
