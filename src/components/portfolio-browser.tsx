"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useSitePreferences } from "@/components/site-preferences";

type Project = { id: string; title: string; category: string; description: string; image: string };

export function PortfolioBrowser({ projects }: { projects: Project[] }) {
  const { t } = useSitePreferences();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const categories = ["", ...Array.from(new Set(projects.map((project) => project.category)))];
  const filtered = useMemo(() => projects.filter((project) => {
    const searchable = `${project.title} ${project.category} ${project.description}`.toLowerCase();
    return (!category || project.category === category) && searchable.includes(query.toLowerCase());
  }), [category, query, projects]);

  return <>
    <div className="mb-9 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-center">
      <div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item || "all"} type="button" onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs transition ${category === item ? "border-accent bg-accent text-[var(--accent-contrast)]" : "border-white/15 text-white/60 hover:border-white/40"}`}>{item ? t(item) : t("Tous")}</button>)}</div>
      <label className="flex items-center gap-2 border-b border-white/20 pb-2 text-white/50"><Search size={15} /><input type="search" aria-label={t("Rechercher un projet")} value={query} onChange={(event) => setQuery(event.target.value)} className="w-44 bg-transparent text-xs text-white outline-none" placeholder={t("Rechercher un projet")} /></label>
    </div>
    {filtered.length ? <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{filtered.map((project) => <Link key={project.id} href={`/portfolio/${project.id}`} className="group block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
      <div className="aspect-[4/3] overflow-hidden rounded-md bg-[var(--surface)] shadow-lg shadow-black/10">
        <div className="h-full w-full bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.035]" style={{ backgroundImage: `url("${project.image}")` }} role="img" aria-label={project.title} />
      </div>
      <div className="pt-3 transition-transform duration-300 group-hover:translate-y-[-2px]">
        <h2 className="text-sm font-medium tracking-tight transition-colors group-hover:text-accent">{project.title}</h2>
        <span className="mt-1 block text-[10px] uppercase tracking-wider text-white/45">{t(project.category)}</span>
      </div>
    </Link>)}</div> : <p className="py-16 text-center text-sm text-white/50">{t("Aucun projet ne correspond à votre recherche.")}</p>}
  </>;
}
