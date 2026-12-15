"use client";

import { FormEvent, useState } from "react";
import { useSitePreferences } from "@/components/site-preferences";

export function ContactForm() {
  const { t } = useSitePreferences();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      if (!response.ok) throw new Error("Message non envoyé");
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-xs text-white/55">{t("Votre nom")}<input name="name" required maxLength={100} className="mt-2 w-full border-b border-white/20 bg-transparent py-3 text-sm text-white outline-none focus:border-accent" placeholder={t("Nom complet")} /></label>
        <label className="text-xs text-white/55">{t("Votre email")}<input name="email" required type="email" maxLength={254} className="mt-2 w-full border-b border-white/20 bg-transparent py-3 text-sm text-white outline-none focus:border-accent" placeholder={t("nom@exemple.com")} /></label>
      </div>
      <label className="block text-xs text-white/55">{t("Sujet")}<input name="subject" required maxLength={160} className="mt-2 w-full border-b border-white/20 bg-transparent py-3 text-sm text-white outline-none focus:border-accent" placeholder={t("Parlons de votre projet")} /></label>
      <label className="block text-xs text-white/55">{t("Votre message")}<textarea name="message" required minLength={10} maxLength={4000} rows={4} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent py-3 text-sm text-white outline-none focus:border-accent" placeholder={t("Quelques mots sur votre idée...")} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[10000px] opacity-0" />
      <button className="button-primary" disabled={state === "sending"}>{state === "sending" ? t("Envoi...") : t("Envoyer le message")}</button>
      <p aria-live="polite" className="text-sm text-white/60">{state === "sent" ? t("Merci, votre message a bien été envoyé.") : state === "error" ? t("Une erreur est survenue. Réessayez dans quelques instants.") : ""}</p>
    </form>
  );
}
