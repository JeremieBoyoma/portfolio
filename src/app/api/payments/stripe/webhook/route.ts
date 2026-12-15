import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) return NextResponse.json({ error: "Webhook Stripe non configuré." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch (error) {
    console.error("Invalid Stripe webhook signature", error);
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") return NextResponse.json({ received: true });
  const session = event.data.object;
  if (session.payment_status !== "paid" || !session.metadata?.serviceId || !session.customer_details?.email) {
    return NextResponse.json({ error: "Session de paiement incomplète." }, { status: 400 });
  }
  try {
    const service = await prisma.service.findUnique({ where: { id: session.metadata.serviceId } });
    if (!service) throw new Error("Paid service does not exist.");
    const email = session.customer_details.email.toLowerCase();
    const name = session.customer_details.name || email;

    await prisma.$transaction(async (transaction) => {
      const client = await transaction.client.upsert({ where: { email }, update: { name }, create: { email, name } });
      const order = await transaction.order.upsert({
        where: { stripeSessionId: session.id },
        update: {},
        create: {
          clientId: client.id,
          serviceId: service.id,
          serviceName: service.name,
          amount: session.amount_total ?? service.price,
          currency: session.currency ?? service.currency.toLowerCase(),
          stripeSessionId: session.id,
        },
      });
      await transaction.payment.upsert({
        where: { providerPaymentId: session.id },
        update: { status: "SUCCEEDED", orderId: order.id },
        create: {
          orderId: order.id,
          provider: "stripe",
          providerPaymentId: session.id,
          amount: session.amount_total ?? service.price,
          currency: session.currency ?? service.currency.toLowerCase(),
          status: "SUCCEEDED",
        },
      });
    });
  } catch (error) {
    console.error("Could not persist confirmed Stripe checkout", error);
    return NextResponse.json({ error: "La commande n'a pas pu être enregistrée." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
