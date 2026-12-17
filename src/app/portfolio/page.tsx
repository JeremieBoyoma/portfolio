import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PortfolioBrowser } from "@/components/portfolio-browser";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Portfolio", description: "Une sélection d'identités visuelles et d'expériences digitales." };

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const projects = await prisma.galleryItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Projets sélectionnés · 2022—2025" english="Selected projects · 2022—2025" /></p>
    <div className="mb-14 flex flex-col justify-between gap-8 border-b border-white/10 pb-10 md:flex-row md:items-end"><h1 className="display text-6xl md:text-8xl"><LocalizedText french="Le travail" english="Work" /><br /><span className="text-white/35"><LocalizedText french="parle." english="speaks." /></span></h1><p className="max-w-sm text-sm leading-7 text-white/50"><LocalizedText french="Des idées singulières façonnées en identités, expériences et produits digitaux." /></p></div>
    <PortfolioBrowser projects={projects.map((project) => ({ id: project.id, title: project.title, category: project.category, description: project.description || project.note, image: project.image }))} />
  </section>;
}
