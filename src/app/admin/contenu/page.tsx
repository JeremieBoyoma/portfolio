import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPortfolio } from "@/components/admin-portfolio";
import { AdminHomepage } from "@/components/admin-homepage";
import { getHomepageContent } from "@/lib/site-content";
import { AdminContact } from "@/components/admin-contact";
import { getContactContent } from "@/lib/contact-content";
import { AdminServices } from "@/components/admin-services";

export const metadata: Metadata = { title: "Gestion du contenu" };

export default async function AdminContentPage() {
  const session = await getSession();
  if (session?.role !== "ADMIN") redirect("/admin/login");
  const [items, domains, homepageContent, contactContent, services] = await Promise.all([
    prisma.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { images: true } } },
    }),
    prisma.portfolioDomain.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { projects: true } } },
    }),
    getHomepageContent(),
    getContactContent(),
    prisma.serviceGalleryItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
  ]);
  const projects = items.map(({ _count, ...item }) => ({ ...item, imageCount: _count.images }));
  const portfolioDomains = domains.map(({ _count, ...domain }) => ({ ...domain, projectCount: _count.projects }));

  return <section className="container-wide min-h-[80vh] pb-24 pt-36">
    <p className="eyebrow mb-4">Espace privé · {session.email}</p>
    <h1 className="display text-5xl md:text-7xl">Contenu<span className="text-accent">.</span></h1>
    <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55">Modifiez l’accueil, la galerie et les informations de contact de votre site.</p>
    <AdminHomepage initialContent={homepageContent} />
    <AdminPortfolio initialDomains={portfolioDomains} initialProjects={projects} />
    <AdminServices initialItems={services} />
    <AdminContact initialContent={contactContent} />
  </section>;
}
