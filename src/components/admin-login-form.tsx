"use client";

import { FormEvent, useState } from "react";
import { useSitePreferences } from "@/components/site-preferences";

export function AdminLoginForm() {
  const { t } = useSitePreferences();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: formData.get("email"), password: formData.get("password") }) });
      if (!response.ok) throw new Error(t("Email ou mot de passe invalide."));
      window.location.assign("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("Connexion impossible."));
      setLoading(false);
    }
  }
  return <form onSubmit={submit} className="space-y-5"><label className="block text-xs text-white/60">{t("Adresse email")}<input name="email" type="email" required className="mt-2 w-full border-b border-white/20 bg-transparent py-3 text-sm outline-none focus:border-accent" /></label><label className="block text-xs text-white/60">{t("Mot de passe")}<input name="password" type="password" required className="mt-2 w-full border-b border-white/20 bg-transparent py-3 text-sm outline-none focus:border-accent" /></label><button disabled={loading} className="button-primary">{loading ? t("Connexion...") : t("Se connecter")}</button>{error && <p role="alert" className="text-sm text-red-300">{error}</p>}</form>;
}
