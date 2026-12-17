import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GalleryEvolution } from "@/components/gallery-evolution";
import { LocalizedText } from "@/components/site-preferences";
import { prisma } from "@/lib/prisma";

type PageProps = { params: Promise<{ id: string; projectId: string }> };

export const dynamic = "force-dynamic";

async function getProject(domainId: string, projectId: string) {
  return prisma.galleryItem.findFirst({
    where: { id: projectId, domainId, domain: { is: { visible: true } } },
    include: {
      domain: { select: { id: true, name: true } },
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id, projectId } = await params;
  const project = await getProject(id, projectId);
  return project ? { title: project.title, description: project.description || project.note } : { title: "Projet introuvable" };
}

export default async function PortfolioEvolutionPage({ params }: PageProps) {
  const { id, projectId } = await params;
  const project = await getProject(id, projectId);
  if (!project?.domain) notFound();

  const images = [
    { id: `cover-${project.id}`, image: project.image, title: project.title, note: "", date: null },
    ...project.images.map((image) => ({
      id: image.id,
      image: image.image,
      title: image.title,
      note: image.note,
      date: image.date?.toISOString().slice(0, 10) ?? null,
    })),
  ];

  return <article className="container-wide min-h-screen pb-24 pt-36">
    <Link href={`/portfolio/${project.domain.id}`} className="button-ghost mb-10 w-fit"><ArrowLeft size={15} /><LocalizedText french={`Retour à ${project.domain.name}`} english={`Back to ${project.domain.name}`} /></Link>
    <header className="mb-12 border-b border-white/10 pb-9">
      <p className="eyebrow mb-4">{project.domain.name}</p>
      <h1 className="display text-5xl md:text-8xl">{project.title}</h1>
      {(project.description || project.note) && <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60">{project.description || project.note}</p>}
    </header>
    <GalleryEvolution images={images} />
  </article>;
}
