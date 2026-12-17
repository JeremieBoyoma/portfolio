import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { LocalizedText } from "@/components/site-preferences";

type PageProps = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await prisma.galleryItem.findUnique({ where: { id }, select: { title: true, description: true, note: true } });
  return project ? { title: project.title, description: project.description || project.note } : { title: "Projet introuvable" };
}

export default async function PortfolioProjectPage({ params }: PageProps) {
  const { id } = await params;
  const project = await prisma.galleryItem.findUnique({
    where: { id },
    include: { images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
  });
  if (!project) notFound();

  return <article className="container-wide min-h-screen pb-24 pt-36">
    <Link href="/portfolio" className="button-ghost mb-10 w-fit"><ArrowLeft size={15} /><LocalizedText french="Retour à la galerie" english="Back to gallery" /></Link>
    <header className="mb-12 border-b border-white/10 pb-9">
      <p className="eyebrow mb-4">{project.category}</p>
      <h1 className="display text-5xl md:text-8xl">{project.title}</h1>
      {(project.description || project.note) && <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60">{project.description || project.note}</p>}
    </header>
    <div className="space-y-8">
      <figure>
        <div role="img" aria-label={project.title} className="aspect-auto min-h-[240px] w-full bg-contain bg-center bg-no-repeat md:min-h-[480px]" style={{ backgroundImage: `url("${project.image}")` }} />
      </figure>
      {project.images.map((image) => <figure key={image.id}>
        <div role="img" aria-label={image.note || project.title} className="aspect-auto min-h-[240px] w-full bg-contain bg-center bg-no-repeat md:min-h-[480px]" style={{ backgroundImage: `url("${image.image}")` }} />
        {image.note && <figcaption className="pt-2 text-xs text-white/45">{image.note}</figcaption>}
      </figure>)}
    </div>
  </article>;
}
