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
        <Link href="/" className="shrink-0 whitespace-nowrap text-[16px] font-bold tracking-[.02em] sm:text-lg md:text-[22px]">JEREMIE BOYOMA</Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => <Link className="text-[14px] font-semibold text-white/70 transition hover:text-white" href={link.href} key={link.href}>{link.label}</Link>)}
        </div>
        <div className="hidden items-center gap-5 md:flex">
          <PreferenceControls />
          <Link className="flex items-center gap-2 text-[14px] font-semibold" href="/contact">{t("Parlons de votre projet")} <ArrowUpRight size={14} /></Link>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <PreferenceControls />
          <button className="p-2" aria-label={open ? t("Fermer le menu") : t("Ouvrir le menu")} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      {open && <div className="border-t border-white/10 bg-[var(--background)] px-[18px] py-5 md:hidden">{links.map((link) => <Link onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 text-base font-semibold" href={link.href} key={link.href}>{link.label}</Link>)}<div className="pt-4"><PreferenceControls /></div></div>}
    </header>
  );
}
