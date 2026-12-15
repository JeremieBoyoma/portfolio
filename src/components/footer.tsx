"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSitePreferences } from "@/components/site-preferences";

export function Footer() {
  const { t } = useSitePreferences();
  return (
    <footer className="border-t border-white/10">
      <div className="container-wide flex flex-col justify-between gap-8 py-9 text-xs text-white/50 md:flex-row md:items-center">
        <Link href="/" className="font-semibold text-white">JB<span className="text-accent">.</span> <span className="ml-2 font-normal text-white/40">{t("Designer & développeur indépendant")}</span></Link>
        <div className="flex flex-wrap gap-6"><Link href="/contact">{t("Contact")} <ArrowUpRight className="ml-1 inline" size={12} /></Link><Link href="/admin/login">{t("Administration")}</Link><span>© {new Date().getFullYear()} — {t("Tous droits réservés")}</span></div>
      </div>
    </footer>
  );
}
