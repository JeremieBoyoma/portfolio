import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageDataUrlSchema } from "@/lib/content-validation";

const projectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().max(5000),
  coverImage: imageDataUrlSchema,
});

const updateSchema = projectSchema.extend({ id: z.string().min(1) });
const orderSchema = z.object({
  order: z.array(z.string().min(1)).refine((order) => new Set(order).size === order.length, "L’ordre contient des doublons."),
});

async function isAdmin() {
  return (await getSession())?.role === "ADMIN";
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les informations et le format de la couverture." }, { status: 400 });

  try {
    const last = await prisma.galleryItem.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const { coverImage, ...data } = parsed.data;
    const item = await prisma.galleryItem.create({
      data: { ...data, image: coverImage, note: data.description.slice(0, 240), sortOrder: (last?.sortOrder ?? -1) + 1 },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("Could not create gallery item", error);
    return NextResponse.json({ error: "Impossible d’ajouter cette image." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const orderParsed = orderSchema.safeParse(body);
  if (orderParsed.success) {
    try {
      const currentItems = await prisma.galleryItem.findMany({ select: { id: true } });
      const submittedIds = new Set(orderParsed.data.order);
      if (submittedIds.size !== currentItems.length || currentItems.some((item) => !submittedIds.has(item.id))) {
        return NextResponse.json({ error: "La liste des images à ordonner est invalide." }, { status: 400 });
      }
      await prisma.$transaction(orderParsed.data.order.map((id, sortOrder) =>
        prisma.galleryItem.update({ where: { id }, data: { sortOrder } }),
      ));
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("Could not reorder gallery items", error);
      return NextResponse.json({ error: "Impossible de modifier l’ordre de la galerie." }, { status: 503 });
    }
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les informations et le format de la couverture." }, { status: 400 });
  const { id, coverImage, ...data } = parsed.data;
  try {
    const item = await prisma.galleryItem.update({
      where: { id },
      data: { ...data, image: coverImage, note: data.description.slice(0, 240) },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
    return NextResponse.json(item);
  } catch (error) {
    console.error("Could not update gallery item", error);
    return NextResponse.json({ error: "Impossible de modifier cette image." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Image invalide." }, { status: 400 });

  try {
    await prisma.galleryItem.delete({ where: { id: parsed.data.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete gallery item", error);
    return NextResponse.json({ error: "Impossible de supprimer cette image." }, { status: 503 });
  }
}
