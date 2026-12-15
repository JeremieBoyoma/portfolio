"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { useSitePreferences } from "@/components/site-preferences";

type Project = { title: string; category: string; description: string; image: string; number: string };

export function PortfolioBrowser({ projects }: { projects: Project[] }) {
  const { t } = useSitePreferences();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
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
    {filtered.length ? <div className="grid gap-x-7 gap-y-12 md:grid-cols-2">{filtered.map((project) => <ProjectCard key={project.title} project={project} />)}</div> : <p className="py-16 text-center text-sm text-white/50">{t("Aucun projet ne correspond à votre recherche.")}</p>}
  </>;
}
