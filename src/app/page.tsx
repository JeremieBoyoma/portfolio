"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { projects, services } from "@/lib/content";
import { ProjectCard } from "@/components/project-card";
import { AnimatedNumber } from "@/components/animated-number";
import { useSitePreferences } from "@/components/site-preferences";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Jérémie Boyoma",
  jobTitle: "Designer & développeur indépendant",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://jeremieboyoma.com",
};

export default function HomePage() {
  const { t } = useSitePreferences();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <section className="grain relative flex min-h-[760px] items-center overflow-hidden border-b border-white/10 pt-20 md:min-h-[850px]">
      <div className="accent-glow pointer-events-none absolute -right-36 top-24 h-[600px] w-[600px] rounded-full blur-[120px]" />
      <div className="container-wide relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr]">
        <div className="reveal">
          <div className="eyebrow mb-7 flex items-center gap-3"><span className="h-px w-8 bg-accent" /> {t("Designer indépendant · Paris & partout")}</div>
          <h1 className="display max-w-[820px] text-[clamp(64px,9vw,120px)]">{t("Des idées")}<br />{t("qui")} <span className="text-accent">{t("prennent")}</span><br />{t("forme.")}</h1>
          <p className="mt-8 max-w-md text-sm leading-7 text-white/55 md:text-base">{t("Je conçois des identités et des expériences digitales singulières pour les marques qui veulent laisser une empreinte.")}</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link className="button-primary" href="/contact">{t("Démarrer un projet")} <ArrowUpRight size={15} /></Link><Link className="button-ghost" href="/portfolio">{t("Explorer mes projets")}</Link></div>
          <div className="mt-14 flex items-center gap-3 text-xs text-white/45"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span> {t("Disponible pour de nouveaux projets — 2025")}</div>
        </div>
        <div className="relative mx-auto w-full max-w-[500px]">
          <div className="accent-glow absolute -inset-8 rounded-[45%] blur-3xl" />
          <div className="hero-portrait relative aspect-[.82] overflow-hidden rounded-[48%_48%_8px_8px] border border-white/10 bg-[#191c18]">
            <div className="hero-art absolute inset-0" />
            <div className="absolute bottom-0 left-1/2 h-[78%] w-[72%] -translate-x-1/2 rounded-t-[48%] bg-[linear-gradient(120deg,#343831,#171a18_48%,#252a24)]" />
            <div className="absolute bottom-[39%] left-[28%] h-[28%] w-[44%] rounded-[48%] bg-[linear-gradient(110deg,#9b7255,#d0a47c_40%,#76533e)] shadow-[0_20px_70px_rgba(0,0,0,.4)]" />
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-[#090a0a]/80 to-transparent" />
            <div className="glass absolute bottom-6 left-6 flex items-center gap-3 rounded-full px-4 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-[var(--accent-contrast)]"><Sparkles size={15} /></span><span className="text-[11px] leading-4">{t("Design avec intention")}<br /><span className="text-white/45">{t("Depuis 2018")}</span></span>
            </div>
          </div>
          <div className="absolute -right-2 top-10 rotate-6 rounded-full border border-white/20 bg-[#141615]/80 px-4 py-2 text-[10px] tracking-wide text-white/70 backdrop-blur">IDENTITÉ · DIGITAL · WEB</div>
        </div>
      </div>
      <Link href="#approche" aria-label={t("Défiler vers le bas")} className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-white/45 md:block"><ArrowDown size={18} /></Link>
    </section>

    <section id="approche" className="container-wide section-space">
      <div className="grid gap-10 md:grid-cols-[.65fr_1.35fr]">
        <p className="eyebrow pt-2">{t("01 / À propos")}</p>
        <div><h2 className="display max-w-4xl text-4xl leading-[1.15] md:text-6xl">{t("Je transforme les idées ambitieuses en")} <span className="text-white/35">{t("expériences claires, sensibles et mémorables.")}</span></h2>
          <div className="mt-9 flex flex-wrap items-end justify-between gap-8">
            <p className="max-w-md text-sm leading-7 text-white/55">{t("Indépendant par choix, créatif par nature. J’accompagne les équipes de la première intuition jusqu’au dernier pixel, avec une attention constante au détail.")}</p>
            <div className="flex gap-10"><div><strong className="text-3xl font-normal"><AnimatedNumber value={7} suffix="+" /></strong><p className="mt-2 text-[10px] uppercase tracking-wider text-white/40">{t("années d'expérience")}</p></div><div><strong className="text-3xl font-normal"><AnimatedNumber value={48} /></strong><p className="mt-2 text-[10px] uppercase tracking-wider text-white/40">{t("projets livrés")}</p></div><div><strong className="text-3xl font-normal"><AnimatedNumber value={12} /></strong><p className="mt-2 text-[10px] uppercase tracking-wider text-white/40">{t("pays touchés")}</p></div></div>
          </div>
        </div>
      </div>
    </section>

    <section className="container-wide pb-28">
      <div className="mb-10 flex items-end justify-between border-t border-white/10 pt-7"><div><p className="eyebrow mb-4">{t("02 / Sélection")}</p><h2 className="display text-4xl md:text-6xl">{t("Projets choisis")}<span className="text-accent">.</span></h2></div><Link href="/portfolio" className="hidden items-center gap-2 text-xs text-white/60 md:flex">{t("Tous les projets")} <ArrowUpRight size={14} /></Link></div>
      <div className="grid gap-8 md:grid-cols-2">{projects.map((project) => <ProjectCard key={project.title} project={project} />)}</div>
    </section>

    <section className="border-y border-white/10 bg-[#0d0f0e]">
      <div className="container-wide section-space">
        <div className="mb-12 grid gap-6 md:grid-cols-[.7fr_1.3fr]"><p className="eyebrow">{t("03 / Services")}</p><div><h2 className="display text-4xl md:text-6xl">{t("Un partenaire,")}<br />{t("plusieurs")} <span className="text-white/35">{t("terrains de jeu.")}</span></h2><p className="mt-5 max-w-lg text-sm leading-6 text-white/50">{t("Une collaboration simple et directe, de la stratégie à la mise en ligne.")}</p></div></div>
        <div className="ml-auto max-w-[820px]">{services.map((service) => <Link href="/services" key={service.number} className="group flex flex-col justify-between gap-4 border-t border-white/10 py-6 transition hover:px-3 sm:flex-row sm:items-center"><div className="flex items-start gap-5"><span className="pt-1 text-[10px] text-accent">{service.number}</span><div><h3 className="text-xl tracking-tight">{t(service.title)}</h3><p className="mt-2 text-xs text-white/45">{t(service.detail)}</p></div></div><span className="flex items-center justify-between gap-5 text-xs text-white/50 sm:justify-end">{t(service.price)}<ArrowUpRight size={15} className="text-white transition group-hover:-translate-y-1 group-hover:translate-x-1" /></span></Link>)}</div>
      </div>
    </section>

    <section className="container-wide section-space">
      <div className="glass rounded-sm px-7 py-12 md:px-14 md:py-16"><div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end"><div><p className="eyebrow mb-6">{t("Votre prochain chapitre")}</p><h2 className="display max-w-3xl text-5xl md:text-7xl">{t("Et si on faisait")}<br />{t("du")} <span className="text-accent">{t("beau travail")}</span> ?</h2></div><Link className="button-primary w-fit" href="/contact">{t("Parlons de votre projet")} <ArrowUpRight size={15} /></Link></div></div>
    </section>
  </>;
}
