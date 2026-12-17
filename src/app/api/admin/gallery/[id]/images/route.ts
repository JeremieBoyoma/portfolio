import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageDataUrlSchema } from "@/lib/content-validation";

type RouteContext = { params: Promise<{ id: string }> };
const imageSchema = z.object({ image: imageDataUrlSchema, note: z.string().trim().max(240) });
const orderSchema = z.object({
  order: z.array(z.string().min(1)).refine((order) => new Set(order).size === order.length, "L’ordre contient des doublons."),
});

async function requireAdmin() {
  return (await getSession())?.role === "ADMIN";
}

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const { id: galleryItemId } = await context.params;
  try {
    const images = await prisma.galleryImage.findMany({
      where: { galleryItemId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(images, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load project images", error);
    return NextResponse.json({ error: "Impossible de charger les images du projet." }, { status: 503 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = imageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez le format de l’image et sa note." }, { status: 400 });

  try {
    const last = await prisma.galleryImage.findFirst({ where: { galleryItemId: id }, orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const image = await prisma.galleryImage.create({
      data: { galleryItemId: id, ...parsed.data, sortOrder: (last?.sortOrder ?? -1) + 1 },
    });
    return NextResponse.json(image, { status: 201 });
  } catch (error) {
    console.error("Could not add project image", error);
    return NextResponse.json({ error: "Impossible d’ajouter cette image au projet." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const { id: galleryItemId } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1), note: z.string().trim().max(240) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "La note de l’image est invalide." }, { status: 400 });

  try {
    const result = await prisma.galleryImage.updateMany({
      where: { id: parsed.data.id, galleryItemId },
      data: { note: parsed.data.note },
    });
    if (!result.count) return NextResponse.json({ error: "Image introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not update project image note", error);
    return NextResponse.json({ error: "Impossible d’enregistrer la note de l’image." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const { id: galleryItemId } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "L’ordre des images est invalide." }, { status: 400 });

  try {
    const currentImages = await prisma.galleryImage.findMany({ where: { galleryItemId }, select: { id: true } });
    const submittedIds = new Set(parsed.data.order);
    if (submittedIds.size !== currentImages.length || currentImages.some((image) => !submittedIds.has(image.id))) {
      return NextResponse.json({ error: "La liste des images à ordonner est invalide." }, { status: 400 });
    }
    await prisma.$transaction(parsed.data.order.map((imageId, sortOrder) =>
      prisma.galleryImage.update({ where: { id: imageId }, data: { sortOrder } }),
    ));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not reorder project images", error);
    return NextResponse.json({ error: "Impossible de modifier l’ordre des images." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const { id: galleryItemId } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Image invalide." }, { status: 400 });

  try {
    const result = await prisma.galleryImage.deleteMany({ where: { id: parsed.data.id, galleryItemId } });
    if (!result.count) return NextResponse.json({ error: "Image introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete project image", error);
    return NextResponse.json({ error: "Impossible de supprimer cette image." }, { status: 503 });
  }
}
