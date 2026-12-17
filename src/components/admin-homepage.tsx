"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";
import type { HomepageContent } from "@/lib/homepage-content";

export function AdminHomepage({ initialContent }: { initialContent: HomepageContent }) {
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
      const response = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "La requête a échoué.";
        throw new Error(reason);
      }
      setMessage("Contenu de l’accueil enregistré.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer le contenu.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="glass mt-10 rounded-lg p-6 md:p-8">
    <h2 className="text-2xl">Haut de l’accueil</h2>
    <p className="mt-2 text-sm text-white/50">Modifiez le texte, l’image principale et les chiffres affichés.</p>
    <form onSubmit={save} className="mt-6 grid gap-5 md:grid-cols-2">
      {([
        ["eyebrow", "Petit texte d’introduction"],
        ["titleLine1", "Titre — ligne 1"],
        ["titleLine2", "Titre — ligne 2"],
        ["intro", "Texte de présentation"],
      ] as const).map(([field, label]) => <label key={field} className="block text-sm">{label}
        {field === "intro" ? <textarea required maxLength={500} rows={3} value={content[field]} onChange={(event) => setContent({ ...content, [field]: event.target.value })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /> : <input required maxLength={field === "eyebrow" ? 120 : 80} value={content[field]} onChange={(event) => setContent({ ...content, [field]: event.target.value })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" />}
      </label>)}
      <label className="block text-sm md:col-span-2">Grande image (JPG, PNG ou WebP, max. 900 Ko)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          setError("");
          try {
            const heroImage = await compressImage(file);
            setContent((current) => ({ ...current, heroImage }));
          } catch (imageError) {
            setError(imageError instanceof Error ? imageError.message : "Impossible de compresser cette image.");
          }
        }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" />
      </label>
      {content.heroImage && <div role="img" aria-label="Aperçu de l’image d’accueil" className="h-64 rounded bg-contain bg-left bg-no-repeat md:col-span-2" style={{ backgroundImage: `url("${content.heroImage}")` }} />}
      <div className="grid gap-4 sm:grid-cols-3 md:col-span-2">
        {([
          ["experienceYears", "Années d’expérience", 80],
          ["deliveredProjects", "Projets livrés", 100000],
          ["countries", "Pays", 250],
        ] as const).map(([field, label, max]) => <label key={field} className="block text-sm">{label}<input type="number" min={0} max={max} step={1} required value={content[field]} onChange={(event) => setContent({ ...content, [field]: Number(event.target.value) })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>)}
      </div>
      {error && <p role="alert" className="text-sm text-red-400 md:col-span-2">{error}</p>}
      {message && <p role="status" className="text-sm text-white/65 md:col-span-2">{message}</p>}
      <div className="md:col-span-2"><button className="button-primary" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer l’accueil"}</button></div>
    </form>
  </section>;
}
