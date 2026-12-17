"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";

type GalleryItem = { id: string; title: string; note: string; category: string; image: string };
type ItemFields = Omit<GalleryItem, "id">;

const emptyFields: ItemFields = { title: "", note: "", category: "Graphic design", image: "" };
export function AdminGallery({ initialItems }: { initialItems: GalleryItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [fields, setFields] = useState<ItemFields>(emptyFields);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function send(method: string, body: unknown) {
    const response = await fetch("/api/admin/gallery", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      const reason = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "La requête a échoué.";
      throw new Error(reason);
    }
    return data;
  }

  function edit(item: GalleryItem) {
    setEditingId(item.id);
    setFields({ title: item.title, note: item.note, category: item.category, image: item.image });
    setError("");
    setMessage("");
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
      const result = await send(editingId ? "PUT" : "POST", editingId ? { ...fields, id: editingId } : fields) as GalleryItem;
      setItems((current) => editingId ? current.map((item) => item.id === result.id ? result : item) : [...current, result]);
      reset();
      setMessage("Image enregistrée.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer l’image.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Supprimer cette image de la galerie ?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await send("DELETE", { id });
      setItems((current) => current.filter((item) => item.id !== id));
      if (editingId === id) reset();
      setMessage("Image supprimée.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer l’image.");
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await send("PUT", { order: reordered.map((item) => item.id) });
      setItems(reordered);
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Impossible de modifier l’ordre.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
    <section>
      <h2 className="mb-5 text-2xl">Galerie ({items.length})</h2>
      <div className="space-y-3">
        {items.map((item, index) => <article key={item.id} className="glass flex gap-4 rounded-lg p-4">
          <div role="img" aria-label={item.title} className="h-24 w-28 shrink-0 rounded bg-cover bg-center" style={{ backgroundImage: `url("${item.image}")` }} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.title}</p>
            <p className="mt-1 text-xs text-white/50">{item.category}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button type="button" disabled={busy || index === 0} onClick={() => void move(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
              <button type="button" disabled={busy || index === items.length - 1} onClick={() => void move(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
              <button type="button" disabled={busy} onClick={() => edit(item)} className="button-ghost !px-3 !py-2">Modifier</button>
              <button type="button" disabled={busy} onClick={() => void remove(item.id)} className="button-ghost !px-3 !py-2">Supprimer</button>
            </div>
          </div>
        </article>)}
        {!items.length && <p className="text-sm text-white/50">La galerie est vide. Ajoutez votre première image.</p>}
      </div>
    </section>

    <form onSubmit={save} className="glass h-fit space-y-5 rounded-lg p-6">
      <h2 className="text-2xl">{editingId ? "Modifier une image" : "Ajouter une image"}</h2>
      <label className="block text-sm">Titre<input required maxLength={120} value={fields.title} onChange={(event) => setFields({ ...fields, title: event.target.value })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Petite note<textarea maxLength={240} value={fields.note} onChange={(event) => setFields({ ...fields, note: event.target.value })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" rows={3} /></label>
      <label className="block text-sm">Catégorie<input required list="gallery-categories" maxLength={80} value={fields.category} onChange={(event) => setFields({ ...fields, category: event.target.value })} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /><datalist id="gallery-categories"><option value="Graphic design" /><option value="Programmation" /><option value="Branding" />{Array.from(new Set(items.map((item) => item.category))).map((category) => <option key={category} value={category} />)}</datalist></label>
      <label className="block text-sm">Image (JPG, PNG ou WebP, max. 900 Ko)<input required={!fields.image} type="file" accept="image/jpeg,image/png,image/webp" onChange={async (event) => {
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
      {fields.image && <div role="img" aria-label="Aperçu de l’image" className="h-56 rounded border border-white/10 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${fields.image}")` }} />}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {message && <p role="status" className="text-sm text-white/65">{message}</p>}
      <div className="flex flex-wrap gap-3"><button className="button-primary" disabled={busy || !fields.image}>{busy ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Ajouter à la galerie"}</button>{editingId && <button type="button" className="button-ghost" onClick={reset}>Annuler</button>}</div>
    </form>
  </div>;
}
