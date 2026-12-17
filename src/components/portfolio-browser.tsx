"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useSitePreferences } from "@/components/site-preferences";

type Project = { id: string; title: string; category: string; description: string; image: string; number: string };

export function PortfolioBrowser({ projects }: { projects: Project[] }) {
  const { t } = useSitePreferences();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);
  const categories = ["", ...Array.from(new Set(projects.map((project) => project.category)))];
  const filtered = useMemo(() => projects.filter((project) => {
    const searchable = `${project.title} ${t(project.description)} ${t(project.category)}`.toLowerCase();
    return (!category || project.category === category) && searchable.includes(query.toLowerCase());
  }), [category, query, projects, t]);
  return <>
    <div className="mb-9 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-center">
      <div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item || "all"} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs transition ${category === item ? "border-accent bg-accent text-[var(--accent-contrast)]" : "border-white/15 text-white/60 hover:border-white/40"}`}>{item ? t(item) : t("Tous")}</button>)}</div>
      <label className="flex items-center gap-2 border-b border-white/20 pb-2 text-white/50"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} className="w-44 bg-transparent text-xs text-white outline-none" placeholder={t("Rechercher un projet")} /></label>
    </div>
    {filtered.length ? <div className="grid gap-x-7 gap-y-12 md:grid-cols-2">{filtered.map((project) => <button key={project.id} type="button" onClick={() => setSelected(project)} className="image-wrap group block text-left">
      <div className="project-tile relative aspect-[1.12] overflow-hidden rounded-lg bg-[var(--surface)]">
        <div className="image-card absolute inset-0" style={{ backgroundImage: `url("${project.image}")` }} role="img" aria-label={`${t("Projet")} ${project.title}`} />
        <div className="project-tile-shade absolute inset-0" />
        <span className="project-badge absolute left-4 top-4 rounded-full border border-white/35 bg-black/20 px-3 py-1.5 text-[9px] uppercase tracking-wider text-white backdrop-blur">{project.category}</span>
        <span className="absolute right-4 top-4 text-[10px] text-white/70">{project.number}</span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white md:p-6"><div><h2 className="text-xl tracking-tight md:text-2xl">{project.title}</h2><p className="mt-2 max-w-xs text-xs leading-5 text-white/75">{project.description}</p></div><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/70 text-xs">+</span></div>
      </div>
    </button>)}</div> : <p className="py-16 text-center text-sm text-white/50">{t("Aucun projet ne correspond à votre recherche.")}</p>}
    {selected && <div role="dialog" aria-modal="true" aria-label={selected.title} className="fixed inset-0 z-[100] grid place-items-center bg-black/90 p-5" onClick={() => setSelected(null)} onKeyDown={(event) => { if (event.key === "Escape") setSelected(null); }}>
      <button type="button" aria-label="Fermer" onClick={() => setSelected(null)} className="absolute right-5 top-5 rounded-full border border-white/30 p-3 text-white"><X size={20} /></button>
      <div className="max-h-[90vh] max-w-6xl" onClick={(event) => event.stopPropagation()}><div role="img" aria-label={selected.title} className="h-[78vh] w-[min(85vw,72rem)] bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${selected.image}")` }} /><div className="mt-4 text-white"><h2 className="text-xl">{selected.title}</h2>{selected.description && <p className="mt-1 text-sm text-white/60">{selected.description}</p>}</div></div>
    </div>}
  </>;
}
