"use client";

import { useState } from "react";
import type { ContactContent } from "@/lib/contact-content";

export function AdminContact({ initialContent }: { initialContent: ContactContent }) {
  const [content, setContent] = useState(initialContent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/contact-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "La requête a échoué.";
        throw new Error(reason);
      }
      setMessage("Informations de contact enregistrées.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer les informations.");
    } finally {
      setBusy(false);
    }
  }

  const updateText = (field: keyof ContactContent, value: string) => setContent((current) => ({ ...current, [field]: value }));

  return <section className="glass mt-10 rounded-lg p-6 md:p-8">
    <h2 className="text-2xl">Page Contact</h2>
    <p className="mt-2 text-sm text-white/50">Les champs laissés vides ne seront pas affichés sur la page publique.</p>
    <form onSubmit={save} className="mt-6 grid gap-5 md:grid-cols-2">
      <label className="block text-sm">Titre — ligne 1<input maxLength={80} value={content.titleLine1} onChange={(event) => updateText("titleLine1", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Titre — ligne 2<input maxLength={80} value={content.titleLine2} onChange={(event) => updateText("titleLine2", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm md:col-span-2">Texte<textarea maxLength={500} rows={3} value={content.intro} onChange={(event) => updateText("intro", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Email<input type="email" maxLength={254} value={content.email} onChange={(event) => updateText("email", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Téléphone<input type="tel" maxLength={40} value={content.phone} onChange={(event) => updateText("phone", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">WhatsApp<input type="tel" maxLength={40} value={content.whatsapp} onChange={(event) => updateText("whatsapp", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Ville (affichée avec une carte)<input maxLength={120} value={content.city} onChange={(event) => updateText("city", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      {error && <p role="alert" className="text-sm text-red-400 md:col-span-2">{error}</p>}
      {message && <p role="status" className="text-sm text-white/65 md:col-span-2">{message}</p>}
      <div className="md:col-span-2"><button className="button-primary" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer Contact"}</button></div>
    </form>
  </section>;
}
