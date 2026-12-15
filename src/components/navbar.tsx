"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { PreferenceControls, useSitePreferences } from "@/components/site-preferences";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t } = useSitePreferences();
  const links = [
    { href: "/portfolio", label: t("Projets") },
    { href: "/services", label: t("Services") },
    { href: "/blog", label: t("Journal") },
    { href: "/contact", label: t("Contact") },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[var(--header)] backdrop-blur-xl">
      <nav className="container-wide flex h-[76px] items-center justify-between gap-4" aria-label={t("Navigation principale")}>
        <Link href="/" className="shrink-0 text-sm font-semibold tracking-tight">JB<span className="ml-1 text-accent">.</span></Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => <Link className="text-[12px] text-white/65 transition hover:text-white" href={link.href} key={link.href}>{link.label}</Link>)}
        </div>
        <div className="hidden items-center gap-5 md:flex">
          <PreferenceControls showAccents />
          <Link className="flex items-center gap-2 text-[12px]" href="/contact">{t("Parlons de votre projet")} <ArrowUpRight size={14} /></Link>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <PreferenceControls />
          <button className="p-2" aria-label={open ? t("Fermer le menu") : t("Ouvrir le menu")} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      {open && <div className="border-t border-white/10 bg-[var(--background)] px-[18px] py-5 md:hidden">{links.map((link) => <Link onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 text-sm" href={link.href} key={link.href}>{link.label}</Link>)}<div className="pt-4"><PreferenceControls showAccents /></div></div>}
    </header>
  );
}
