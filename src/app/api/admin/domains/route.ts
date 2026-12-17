import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageDataUrlSchema } from "@/lib/content-validation";

const domainSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(5000),
  coverImage: imageDataUrlSchema,
  visible: z.boolean(),
});
const updateSchema = domainSchema.extend({ id: z.string().min(1) });
const orderSchema = z.object({
  order: z.array(z.string().min(1)).refine((order) => new Set(order).size === order.length, "L’ordre contient des doublons."),
});

async function isAdmin() {
  return (await getSession())?.role === "ADMIN";
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = domainSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez le nom, la description et le format de la couverture." }, { status: 400 });

  try {
    const last = await prisma.portfolioDomain.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const domain = await prisma.portfolioDomain.create({
      data: { ...parsed.data, sortOrder: (last?.sortOrder ?? -1) + 1 },
      include: { _count: { select: { projects: true } } },
    });
    return NextResponse.json(domain, { status: 201 });
  } catch (error) {
    console.error("Could not create portfolio domain", error);
    return NextResponse.json({ error: "Impossible d’ajouter ce domaine." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const orderParsed = orderSchema.safeParse(body);
  if (orderParsed.success) {
    try {
      const currentDomains = await prisma.portfolioDomain.findMany({ select: { id: true } });
      const submittedIds = new Set(orderParsed.data.order);
      if (submittedIds.size !== currentDomains.length || currentDomains.some((domain) => !submittedIds.has(domain.id))) {
        return NextResponse.json({ error: "La liste des domaines à ordonner est invalide." }, { status: 400 });
      }
      await prisma.$transaction(orderParsed.data.order.map((id, sortOrder) =>
        prisma.portfolioDomain.update({ where: { id }, data: { sortOrder } }),
      ));
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("Could not reorder portfolio domains", error);
      return NextResponse.json({ error: "Impossible de modifier l’ordre des domaines." }, { status: 503 });
    }
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez le nom, la description et le format de la couverture." }, { status: 400 });
  const { id, ...data } = parsed.data;
  try {
    const domain = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.portfolioDomain.update({
        where: { id },
        data,
        include: { _count: { select: { projects: true } } },
      });
      await transaction.galleryItem.updateMany({ where: { domainId: id }, data: { category: data.name } });
      return updated;
    });
    return NextResponse.json(domain);
  } catch (error) {
    console.error("Could not update portfolio domain", error);
    return NextResponse.json({ error: "Impossible de modifier ce domaine." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1), visible: z.boolean() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Visibilité du domaine invalide." }, { status: 400 });

  try {
    const result = await prisma.portfolioDomain.updateMany({
      where: { id: parsed.data.id },
      data: { visible: parsed.data.visible },
    });
    if (!result.count) return NextResponse.json({ error: "Domaine introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not change portfolio domain visibility", error);
    return NextResponse.json({ error: "Impossible de modifier la visibilité de ce domaine." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Domaine invalide." }, { status: 400 });

  try {
    const result = await prisma.portfolioDomain.deleteMany({
      where: { id: parsed.data.id, projects: { none: {} } },
    });
    if (result.count) return NextResponse.json({ ok: true });
    const domain = await prisma.portfolioDomain.findUnique({ where: { id: parsed.data.id }, select: { id: true } });
    if (!domain) return NextResponse.json({ error: "Domaine introuvable." }, { status: 404 });
    return NextResponse.json({ error: "Un domaine ne peut être supprimé que s’il ne contient aucun projet." }, { status: 409 });
  } catch (error) {
    console.error("Could not delete portfolio domain", error);
    return NextResponse.json({ error: "Impossible de supprimer ce domaine." }, { status: 503 });
  }
}
