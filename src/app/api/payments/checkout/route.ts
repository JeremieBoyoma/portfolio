import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ serviceId: z.string().min(1).max(100) });

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`checkout:${ip}`, 8, 60_000).allowed) {
    return NextResponse.json({ error: "Trop de tentatives. Réessayez dans une minute." }, { status: 429 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Service invalide." }, { status: 400 });
  try {
    const service = await prisma.service.findUnique({ where: { slug: parsed.data.serviceId } });
    if (service && !service.active) return NextResponse.json({ error: "Ce service n'est pas disponible." }, { status: 404 });
    if (!service) return NextResponse.json({ error: "Ce service n'est pas configuré pour le paiement en ligne." }, { status: 404 });
    const stripe = getStripe();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      billing_address_collection: "required",
      line_items: [{ quantity: 1, price_data: { currency: service.currency.toLowerCase(), unit_amount: service.price, product_data: { name: service.name, description: service.description } } }],
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/services?checkout=cancelled`,
      metadata: { serviceId: service.id },
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Checkout session could not be created", error);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible." }, { status: 503 });
  }
}
