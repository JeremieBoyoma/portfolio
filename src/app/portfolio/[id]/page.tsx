import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { LocalizedText } from "@/components/site-preferences";

type PageProps = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

async function getDomain(id: string) {
  return prisma.portfolioDomain.findFirst({
    where: { id, visible: true },
    include: {
      projects: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { _count: { select: { images: true } } },
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const domain = await getDomain(id);
  return domain ? { title: domain.name, description: domain.description || `Projets du domaine ${domain.name}.` } : { title: "Domaine introuvable" };
}

export default async function PortfolioDomainPage({ params }: PageProps) {
  const { id } = await params;
  const domain = await getDomain(id);
  if (!domain) notFound();

  return <section className="container-wide min-h-screen pb-24 pt-36">
    <Link href="/portfolio" className="button-ghost mb-10 w-fit"><ArrowLeft size={15} /><LocalizedText french="Retour aux domaines" english="Back to domains" /></Link>
    <header className="mb-12 grid gap-8 border-b border-white/10 pb-10 md:grid-cols-[1fr_.8fr] md:items-end">
      <div>
        <p className="eyebrow mb-4">{domain.projects.length} projet{domain.projects.length > 1 ? "s" : ""}</p>
        <h1 className="display text-5xl md:text-8xl">{domain.name}</h1>
      </div>
      {domain.description && <p className="max-w-xl text-sm leading-7 text-white/55">{domain.description}</p>}
    </header>
    {domain.projects.length ? <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {domain.projects.map((project) => <Link key={project.id} href={`/portfolio/${domain.id}/${project.id}`} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
        <div className="aspect-[4/3] overflow-hidden rounded-md bg-[var(--surface)] shadow-lg shadow-black/10">
          <div role="img" aria-label={project.title} className="h-full w-full bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.035]" style={{ backgroundImage: `url("${project.image}")` }} />
        </div>
        <div className="pt-3 transition-transform duration-300 group-hover:translate-y-[-2px]">
          <h2 className="text-sm font-medium tracking-tight transition-colors group-hover:text-accent">{project.title}</h2>
          {(project.description || project.note) && <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/45">{project.description || project.note}</p>}
          <span className="mt-2 block text-[10px] uppercase tracking-wider text-white/40">{project._count.images} étape{project._count.images === 1 ? "" : "s"}</span>
        </div>
      </Link>)}
    </div> : <p className="border-y border-white/10 py-12 text-center text-sm text-white/50">Aucun projet dans ce domaine pour le moment.</p>}
  </section>;
}
