import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "@/components/site-preferences";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Services", description: "Design graphique, branding, UI/UX et développement web." };

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await prisma.serviceGalleryItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Services · Collaboration sur mesure" english="Services · Tailored collaboration" /></p>
    <div className="mb-16 grid gap-8 border-b border-white/10 pb-12 md:grid-cols-[1.2fr_.8fr] md:items-end"><h1 className="display text-6xl md:text-8xl"><LocalizedText french="De l'idée" english="From idea" /><br /><span className="text-white/35"><LocalizedText french="au réel." english="to reality." /></span></h1><p className="max-w-sm text-sm leading-7 text-white/50"><LocalizedText french="Chaque projet est unique. Voici les expertises que je réunis pour faire avancer le vôtre — avec transparence, soin et exigence." /></p></div>
    <div className="mx-auto max-w-6xl">
      {services.length ? services.map((service, index) => <article key={service.id} className="grid gap-8 border-b border-white/10 py-10 md:grid-cols-2 md:items-center md:gap-14 md:py-16">
        <div role="img" aria-label={service.title} className={`aspect-[4/3] rounded-[15px] bg-cover bg-center ${index % 2 ? "md:order-2" : ""}`} style={{ backgroundImage: `url("${service.image}")` }} />
        <div className={index % 2 ? "md:order-1" : ""}>
          <h2 className="display text-3xl md:text-5xl">{service.title}</h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/55">{service.note}</p>
        </div>
      </article>) : <p className="border-y border-white/10 py-12 text-center text-sm text-white/50"><LocalizedText french="Aucun service n’est disponible pour le moment." english="No services are available yet." /></p>}
    </div>
    <div className="mt-12 flex justify-center"><Link className="button-primary" href="/contact"><LocalizedText french="Demander un devis" english="Request a quote" /></Link></div>
  </section>;
}
