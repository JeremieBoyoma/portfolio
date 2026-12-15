import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CheckoutButton } from "@/components/checkout-button";
import { services } from "@/lib/content";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Services", description: "Design graphique, branding, UI/UX et développement web." };

export default function ServicesPage() {
  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Services · Collaboration sur mesure" english="Services · Tailored collaboration" /></p>
    <div className="mb-16 grid gap-8 border-b border-white/10 pb-12 md:grid-cols-[1.2fr_.8fr] md:items-end"><h1 className="display text-6xl md:text-8xl"><LocalizedText french="De l'idée" english="From idea" /><br /><span className="text-white/35"><LocalizedText french="au réel." english="to reality." /></span></h1><p className="max-w-sm text-sm leading-7 text-white/50"><LocalizedText french="Chaque projet est unique. Voici les expertises que je réunis pour faire avancer le vôtre — avec transparence, soin et exigence." /></p></div>
    <div className="mx-auto max-w-4xl">{services.map((service) => <article key={service.number} className="grid gap-5 border-b border-white/10 py-8 md:grid-cols-[60px_1fr_auto] md:items-center"><span className="eyebrow">{service.number}</span><div><h2 className="text-2xl tracking-tight"><LocalizedText french={service.title} /></h2><p className="mt-2 max-w-lg text-sm leading-6 text-white/50"><LocalizedText french={service.detail} /> <LocalizedText french=" Stratégie, création et accompagnement inclus." english="Strategy, creation, and guidance included." /></p><p className="mt-3 text-xs text-accent"><LocalizedText french={service.price} /></p></div><div className="flex flex-wrap items-center gap-3"><CheckoutButton serviceId={service.slug} serviceName={service.title} /><Link href="/contact" className="grid h-10 w-10 place-items-center rounded-full border border-white/15"><span className="sr-only"><LocalizedText french={`Demander un devis pour ${service.title}`} english={`Request a quote for ${service.title}`} /></span><ArrowUpRight size={15} /></Link></div></article>)}</div>
    <p className="mt-8 text-xs leading-6 text-white/40"><LocalizedText french="Le paiement en ligne est disponible après configuration de Stripe et de services tarifés en base de données. Pour un devis personnalisé," /> <Link className="text-white underline" href="/contact"><LocalizedText french="écrivez-moi" /></Link>.</p>
  </section>;
}
