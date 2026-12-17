import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageDataUrlSchema } from "@/lib/content-validation";

type RouteContext = { params: Promise<{ id: string }> };
const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La date est invalide.")
  .refine((value) => {
    const parsedDate = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === value;
  }, "La date est invalide.")
  .nullable()
  .default(null);
const imageSchema = z.object({
  image: imageDataUrlSchema,
  title: z.string().trim().max(160).default(""),
  note: z.string().trim().max(5000).default(""),
  date: dateSchema,
});
const imageFieldsSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().max(160),
  note: z.string().trim().max(5000),
  date: dateSchema,
});
const orderSchema = z.object({
  order: z.array(z.string().min(1)).refine((order) => new Set(order).size === order.length, "L’ordre contient des doublons."),
});

function dateValue(value: string | null) {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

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
      data: {
        galleryItemId: id,
        image: parsed.data.image,
        title: parsed.data.title,
        note: parsed.data.note,
        date: dateValue(parsed.data.date),
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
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
  const parsed = imageFieldsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Les textes ou la date de l’image sont invalides." }, { status: 400 });

  try {
    const result = await prisma.galleryImage.updateMany({
      where: { id: parsed.data.id, galleryItemId },
      data: {
        title: parsed.data.title,
        note: parsed.data.note,
        date: dateValue(parsed.data.date),
      },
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
