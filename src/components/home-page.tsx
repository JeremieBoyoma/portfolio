"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, Globe2, Sparkles } from "lucide-react";
import { services } from "@/lib/content";
import { AnimatedNumber } from "@/components/animated-number";
import { LocalizedText, useSitePreferences } from "@/components/site-preferences";
import { useEffect, useState } from "react";
import { defaultHomepageContent, type HomepageContent } from "@/lib/homepage-content";

type FeaturedDomain = { id: string; name: string; coverImage: string | null };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Jérémie Boyoma",
  jobTitle: "Designer & développeur indépendant",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://jeremieboyoma.com",
};

export function HomePageClient({ domains }: { domains: FeaturedDomain[] }) {
  const { t } = useSitePreferences();
  const [content, setContent] = useState<HomepageContent>(defaultHomepageContent);
  useEffect(() => {
    let active = true;
    void fetch("/api/site-content/homepage").then(async (response) => {
      if (!response.ok) throw new Error(`Homepage content request failed: ${response.status}`);
      return response.json() as Promise<HomepageContent>;
    }).then((homepage) => {
      if (active) setContent(homepage);
    }).catch((error: unknown) => console.error("Could not load homepage content", error));
    return () => { active = false; };
  }, []);
  const stats = [
    { value: content.experienceYears, suffix: "+", label: t("années d'expérience"), Icon: Sparkles },
    { value: content.deliveredProjects, suffix: "+", label: t("projets livrés"), Icon: BriefcaseBusiness },
    { value: content.countries, suffix: "", label: t("pays touchés"), Icon: Globe2 },
  ];

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

    <section className="grain home-hero relative overflow-hidden border-b border-white/10">
      <div className="container-wide relative grid min-h-[720px] items-center gap-8 pb-16 pt-28 md:min-h-[800px] md:pt-32 lg:grid-cols-[1.12fr_.88fr]">
        <div className="reveal relative z-10 py-8">
          <p className="eyebrow mb-7 flex items-center gap-3"><span className="h-px w-8 bg-accent" />{t(content.eyebrow)}</p>
          <h1 className="hero-headline display max-w-[820px] text-[clamp(60px,10.6vw,142px)]">
            <span>{t(content.titleLine1)}</span>
            <span className="hero-headline-second">{t(content.titleLine2)}</span>
          </h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-white/60 md:text-base">{t(content.intro)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="button-primary" href="/portfolio">{t("Explorer mes projets")} <ArrowUpRight size={15} /></Link>
            <Link className="button-ghost" href="/contact">{t("Démarrer un projet")}</Link>
          </div>
          <div className="mt-10 flex items-center gap-3 text-xs text-white/55">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>
            {t("Disponible pour de nouveaux projets")}
          </div>
        </div>

        <div className="hero-visual relative mx-auto w-full max-w-[510px]">
          {content.heroImage && <div className="hero-visual-image absolute inset-0" style={{ backgroundImage: `url("${content.heroImage}")` }} role="img" aria-label={t("Un aperçu de mon univers créatif")} />}
          <div className="hero-visual-shade absolute inset-0" />
          <div className="hero-visual-mark absolute bottom-4 left-4 text-left" aria-hidden="true">JB</div>
          <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-3 py-2 text-[10px] tracking-[.15em] text-white backdrop-blur-md">
            <Sparkles size={13} /> {t("IDENTITÉ · DIGITAL · WEB")}
          </div>
          <div className="glass absolute bottom-5 right-5 rounded-sm px-4 py-3 text-[10px] leading-5 text-white/80">
            {t("Design avec intention")}<br /><span className="text-white/50">{t("Depuis 2018")}</span>
          </div>
        </div>

        <Link href="#approche" aria-label={t("Défiler vers le bas")} className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-white/50 md:block"><ArrowDown size={18} /></Link>
      </div>
    </section>

    <section id="approche" className="container-wide stat-strip -mt-7 relative z-10 grid grid-cols-3 overflow-hidden rounded-xl">
      {stats.map(({ value, suffix, label, Icon }, index) => <div key={label} className={`stat-item flex flex-col items-center justify-center px-4 py-6 text-center md:py-7 ${index > 0 ? "md:border-l md:border-white/10" : ""}`}>
        <Icon size={18} className="mb-3 text-white/65" strokeWidth={1.5} />
        <strong className="text-3xl font-normal tracking-tight md:text-4xl"><AnimatedNumber value={value} suffix={suffix} /></strong>
        <span className="mt-2 text-[9px] uppercase tracking-[.16em] text-white/45 md:text-[10px]">{label}</span>
      </div>)}
    </section>

    <section className="container-wide section-space">
      <div className="mb-9 flex items-end justify-between border-t border-white/10 pt-7">
        <div><p className="eyebrow mb-4">{t("02 / Sélection")}</p><h2 className="display text-4xl md:text-6xl">{t("Projets choisis")}<span className="text-accent">.</span></h2></div>
        <Link href="/portfolio" className="hidden items-center gap-2 text-xs text-white/60 transition hover:text-white md:flex">{t("Tous les projets")} <ArrowUpRight size={14} /></Link>
      </div>
      {domains.length ? <div className="grid gap-5 md:grid-cols-3">{domains.map((domain, index) => <Link key={domain.id} href={`/portfolio/${domain.id}`} className="image-wrap group block">
        <div className="project-tile relative aspect-[1.12] overflow-hidden rounded-lg bg-[var(--surface)]">
          {domain.coverImage && <div className="image-card absolute inset-0" style={{ backgroundImage: `url("${domain.coverImage}")` }} role="img" aria-label={domain.name} />}
          <div className="project-tile-shade absolute inset-0" />
          <span className="absolute right-4 top-4 text-[10px] text-white/70">{String(index + 1).padStart(2, "0")}</span>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white md:p-6">
            <h3 className="text-xl tracking-tight md:text-2xl">{domain.name}</h3>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/70 transition group-hover:rotate-45 group-hover:bg-white group-hover:text-black"><ArrowUpRight size={18} /></span>
          </div>
        </div>
      </Link>)}</div> : <p className="border-y border-white/10 py-8 text-center text-sm text-white/50"><LocalizedText french="Aucun domaine disponible pour le moment." english="No domains are available yet." /></p>}
      <Link href="/portfolio" className="button-ghost mt-8 w-fit md:hidden">{t("Tous les projets")} <ArrowUpRight size={14} /></Link>
    </section>

    <section className="border-y border-white/10 bg-[var(--surface)]">
      <div className="container-wide section-space">
        <div className="mb-12 grid gap-6 md:grid-cols-[.65fr_1.35fr]">
          <p className="eyebrow">{t("03 / Services")}</p>
          <div>
            <h2 className="display text-4xl md:text-6xl">{t("Un partenaire,")}<br />{t("plusieurs")} <span className="text-white/35">{t("terrains de jeu.")}</span></h2>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/55">{t("Une collaboration simple et directe, de la stratégie à la mise en ligne.")}</p>
          </div>
        </div>
        <div className="capability-grid grid gap-3 sm:grid-cols-2">
          {services.map((service) => <Link href="/services" key={service.number} className="capability-card group flex min-h-40 flex-col justify-between rounded-lg border border-white/10 p-5 transition hover:border-white/30 md:p-7">
            <div className="flex items-start justify-between gap-4">
              <span className="text-[10px] tracking-[.14em] text-accent">{service.number}</span>
              <ArrowUpRight size={16} className="text-white/45 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
            </div>
            <div>
              <h3 className="text-lg tracking-tight md:text-xl">{t(service.title)}</h3>
              <p className="mt-2 text-xs leading-5 text-white/50">{t(service.detail)}</p>
              <p className="mt-4 text-[10px] uppercase tracking-wider text-white/45">{t(service.price)}</p>
            </div>
          </Link>)}
        </div>
      </div>
    </section>

    <section id="contact" className="container-wide section-space">
      <div className="contact-banner grid gap-8 rounded-xl border border-white/15 p-7 md:grid-cols-[1fr_auto] md:items-end md:p-12">
        <div>
          <p className="eyebrow mb-5">{t("Votre prochain chapitre")}</p>
          <h2 className="display max-w-3xl text-4xl md:text-6xl">{t("Et si on faisait")}<br />{t("du")} <span className="text-white/40">{t("beau travail")}</span> ?</h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/55">{t("Une collaboration simple et directe, de la stratégie à la mise en ligne.")}</p>
        </div>
        <Link className="button-primary w-fit" href="/contact">{t("Parlons de votre projet")} <ArrowUpRight size={15} /></Link>
      </div>
    </section>
  </>;
}
