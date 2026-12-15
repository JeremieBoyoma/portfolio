"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useSitePreferences } from "@/components/site-preferences";

type Project = { title: string; category: string; description: string; image: string; number: string };

export function ProjectCard({ project }: { project: Project }) {
  const { t } = useSitePreferences();
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.65 }}>
    <Link href="/portfolio" className="image-wrap group block">
      <div className="relative aspect-[1.25] overflow-hidden rounded-sm bg-[var(--surface)]">
        <div className="image-card absolute inset-0" style={{ backgroundImage: `url("${project.image}")` }} role="img" aria-label={`${t("Projet")} ${project.title}`} />
        <span className="project-badge absolute left-5 top-5 rounded-full border border-white/35 bg-black/20 px-3 py-1 text-[10px] backdrop-blur">{t(project.category)}</span>
        <span className="absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-white text-black transition group-hover:rotate-45"><ArrowUpRight size={18} /></span>
      </div>
      <div className="flex items-start justify-between pt-5">
        <div><h3 className="text-xl tracking-tight">{project.title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-white/50">{t(project.description)}</p></div>
        <span className="pt-1 text-xs text-white/40">{project.number}</span>
      </div>
    </Link>
    </motion.div>
  );
}
