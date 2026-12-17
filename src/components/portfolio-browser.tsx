import Link from "next/link";

type Domain = { id: string; name: string; description: string; coverImage: string | null; projectCount: number };

export function PortfolioBrowser({ domains }: { domains: Domain[] }) {
  return domains.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {domains.map((domain, index) => <Link key={domain.id} href={`/portfolio/${domain.id}`} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-[var(--surface)] shadow-lg shadow-black/10">
        {domain.coverImage && <div role="img" aria-label={domain.name} className="h-full w-full bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.035]" style={{ backgroundImage: `url("${domain.coverImage}")` }} />}
        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] uppercase tracking-wider text-white/75">0{index + 1}</span>
      </div>
      <div className="flex items-start justify-between gap-4 pt-4 transition-transform duration-300 group-hover:translate-y-[-2px]">
        <div>
          <h2 className="text-xl font-medium tracking-tight transition-colors group-hover:text-accent">{domain.name}</h2>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/50">{domain.description || "Une sélection de projets dans ce domaine."}</p>
        </div>
        <span className="shrink-0 pt-1 text-[10px] uppercase tracking-wider text-white/45">{domain.projectCount} projet{domain.projectCount > 1 ? "s" : ""}</span>
      </div>
    </Link>)}
  </div> : <p className="border-y border-white/10 py-12 text-center text-sm text-white/50">Aucun domaine disponible pour le moment.</p>;
}
