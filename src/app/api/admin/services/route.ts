import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageDataUrlSchema } from "@/lib/content-validation";

const serviceSchema = z.object({
  title: z.string().trim().min(1).max(120),
  note: z.string().trim().min(1).max(5000),
  image: imageDataUrlSchema,
});
const updateSchema = serviceSchema.extend({ id: z.string().min(1) });
const orderSchema = z.object({
  order: z.array(z.string().min(1)).refine((order) => new Set(order).size === order.length, "L’ordre contient des doublons."),
});

async function isAdmin() {
  return (await getSession())?.role === "ADMIN";
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez le titre, la note et le format de l’image." }, { status: 400 });

  try {
    const last = await prisma.serviceGalleryItem.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const item = await prisma.serviceGalleryItem.create({
      data: { ...parsed.data, sortOrder: (last?.sortOrder ?? -1) + 1 },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("Could not create service gallery item", error);
    return NextResponse.json({ error: "Impossible d’ajouter ce service." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const orderParsed = orderSchema.safeParse(body);
  if (orderParsed.success) {
    try {
      const currentItems = await prisma.serviceGalleryItem.findMany({ select: { id: true } });
      const submittedIds = new Set(orderParsed.data.order);
      if (submittedIds.size !== currentItems.length || currentItems.some((item) => !submittedIds.has(item.id))) {
        return NextResponse.json({ error: "La liste des services à ordonner est invalide." }, { status: 400 });
      }
      await prisma.$transaction(orderParsed.data.order.map((id, sortOrder) =>
        prisma.serviceGalleryItem.update({ where: { id }, data: { sortOrder } }),
      ));
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("Could not reorder service gallery items", error);
      return NextResponse.json({ error: "Impossible de modifier l’ordre des services." }, { status: 503 });
    }
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez le titre, la note et le format de l’image." }, { status: 400 });
  const { id, ...data } = parsed.data;
  try {
    const item = await prisma.serviceGalleryItem.update({ where: { id }, data });
    return NextResponse.json(item);
  } catch (error) {
    console.error("Could not update service gallery item", error);
    return NextResponse.json({ error: "Impossible de modifier ce service." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Service invalide." }, { status: 400 });

  try {
    await prisma.serviceGalleryItem.delete({ where: { id: parsed.data.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete service gallery item", error);
    return NextResponse.json({ error: "Impossible de supprimer ce service." }, { status: 503 });
  }
}
