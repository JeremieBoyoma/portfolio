import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(300).optional(),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`contact:${ip}`, 4, 60_000).allowed) {
    return NextResponse.json({ error: "Trop de messages. Réessayez dans une minute." }, { status: 429 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Veuillez vérifier les champs du formulaire." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });

  try {
    await prisma.contact.create({ data: { name: parsed.data.name, email: parsed.data.email, subject: parsed.data.subject, message: parsed.data.message } });
  } catch (error) {
    console.error("Contact message could not be stored", error);
    return NextResponse.json({ error: "Le message n'a pas pu être enregistré." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
