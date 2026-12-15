"use client";

import { useSitePreferences } from "@/components/site-preferences";

export function AdminLogout() {
  const { t } = useSitePreferences();
  return <button className="button-ghost" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/admin/login"); }}>{t("Déconnexion")}</button>;
}
