"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useSitePreferences } from "@/components/site-preferences";

type Project = { id: string; title: string; category: string; description: string; image: string; number: string };

export function ProjectCard({ project }: { project: Project }) {
  const { t } = useSitePreferences();
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.65 }}>
      <Link href={`/portfolio/${project.id}`} className="image-wrap group block">
        <div className="project-tile relative aspect-[1.12] overflow-hidden rounded-lg bg-[var(--surface)]">
          <div className="image-card absolute inset-0" style={{ backgroundImage: `url("${project.image}")` }} role="img" aria-label={`${t("Projet")} ${project.title}`} />
          <div className="project-tile-shade absolute inset-0" />
          <span className="project-badge absolute left-4 top-4 rounded-full border border-white/35 bg-black/20 px-3 py-1.5 text-[9px] uppercase tracking-wider text-white backdrop-blur">{t(project.category)}</span>
          <span className="absolute right-4 top-4 text-[10px] text-white/70">{project.number}</span>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white md:p-6">
            <div>
              <h3 className="text-xl tracking-tight md:text-2xl">{project.title}</h3>
              <p className="mt-2 max-w-xs text-xs leading-5 text-white/75">{t(project.description)}</p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/70 transition group-hover:rotate-45 group-hover:bg-white group-hover:text-black"><ArrowUpRight size={18} /></span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
