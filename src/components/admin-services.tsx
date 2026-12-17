"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";

type ServiceItem = { id: string; title: string; note: string; image: string; sortOrder: number };
type ServiceFields = Omit<ServiceItem, "id" | "sortOrder">;
const emptyFields: ServiceFields = { title: "", note: "", image: "" };

export function AdminServices({ initialItems }: { initialItems: ServiceItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [fields, setFields] = useState<ServiceFields>(emptyFields);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function send<T>(method: string, body: unknown): Promise<T> {
    const response = await fetch("/api/admin/services", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      const reason = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "La requête a échoué.";
      throw new Error(reason);
    }
    return data as T;
  }

  function reset() {
    setEditingId(null);
    setFields(emptyFields);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const saved = await send<ServiceItem>(editingId ? "PUT" : "POST", editingId ? { ...fields, id: editingId } : fields);
      setItems((current) => current.some((item) => item.id === saved.id)
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [...current, saved]);
      reset();
      setMessage("Service enregistré.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer le service.");
    } finally {
      setBusy(false);
    }
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>("PUT", { order: reordered.map((item) => item.id) });
      setItems(reordered);
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Impossible de modifier l’ordre des services.");
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(id: string) {
    if (!window.confirm("Supprimer ce service ?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await send<{ ok: boolean }>("DELETE", { id });
      setItems((current) => current.filter((item) => item.id !== id));
      if (editingId === id) reset();
      setMessage("Service supprimé.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer le service.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mt-14 border-t border-white/10 pt-10">
    <h2 className="mb-2 text-2xl">Services ({items.length})</h2>
    <p className="mb-6 text-sm text-white/50">Gérez les images et les textes affichés sur la page Services.</p>
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
      <div className="space-y-3">
        {items.map((item, index) => <article key={item.id} className="glass flex gap-4 rounded-lg p-4">
          <div role="img" aria-label={item.title} className="h-24 w-28 shrink-0 rounded-[15px] bg-cover bg-center" style={{ backgroundImage: `url("${item.image}")` }} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-white/50">{item.note}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button type="button" disabled={busy || index === 0} onClick={() => void moveItem(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
              <button type="button" disabled={busy || index === items.length - 1} onClick={() => void moveItem(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
              <button type="button" disabled={busy} onClick={() => { setEditingId(item.id); setFields({ title: item.title, note: item.note, image: item.image }); setError(""); setMessage(""); }} className="button-ghost !px-3 !py-2">Modifier</button>
              <button type="button" disabled={busy} onClick={() => void removeItem(item.id)} className="button-ghost !px-3 !py-2">Supprimer</button>
            </div>
          </div>
        </article>)}
        {!items.length && <p className="text-sm text-white/50">La galerie de services est vide. Ajoutez votre premier service.</p>}
      </div>

      <form onSubmit={save} className="glass h-fit space-y-5 rounded-lg p-6">
        <h3 className="text-xl">{editingId ? "Modifier un service" : "Ajouter un service"}</h3>
        <label className="block text-sm">Titre<input required maxLength={120} value={fields.title} onChange={(event) => setFields((current) => ({ ...current, title: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
        <label className="block text-sm">Note<textarea required maxLength={5000} rows={5} value={fields.note} onChange={(event) => setFields((current) => ({ ...current, note: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
        <label className="block text-sm">Image (JPG, PNG ou WebP, max. 900 Ko)<input type="file" accept="image/jpeg,image/png,image/webp" required={!fields.image} onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          setError("");
          try {
            const image = await compressImage(file);
            setFields((current) => ({ ...current, image }));
          } catch (imageError) {
            setError(imageError instanceof Error ? imageError.message : "Impossible de compresser cette image.");
          }
        }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
        {fields.image && <div role="img" aria-label="Aperçu du service" className="aspect-[4/3] rounded-[15px] bg-cover bg-center" style={{ backgroundImage: `url("${fields.image}")` }} />}
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        {message && <p role="status" className="text-sm text-white/65">{message}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="button-primary" disabled={busy || !fields.image || !fields.title.trim() || !fields.note.trim()}>{busy ? "Enregistrement…" : editingId ? "Enregistrer le service" : "Ajouter le service"}</button>
          {editingId && <button type="button" className="button-ghost" onClick={reset}>Annuler</button>}
        </div>
      </form>
    </div>
  </section>;
}
