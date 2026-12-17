import { NextResponse } from "next/server";
import { getHomepageContent } from "@/lib/site-content";

export async function GET() {
  try {
    return NextResponse.json(await getHomepageContent(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load homepage content", error);
    return NextResponse.json({ error: "Impossible de charger le contenu de l’accueil." }, { status: 503 });
  }
}
