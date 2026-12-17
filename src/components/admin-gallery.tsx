"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";

type ProjectImage = { id: string; image: string; note: string; sortOrder: number };
type GalleryProject = {
  id: string;
  title: string;
  note: string;
  description: string;
  category: string;
  image: string;
  sortOrder: number;
  imageCount: number;
};
type ProjectFields = {
  title: string;
  category: string;
  description: string;
  coverImage: string;
  images: Array<ProjectImage & { localId: string }>;
};

const emptyFields: ProjectFields = { title: "", category: "Graphic design", description: "", coverImage: "", images: [] };

export function AdminGallery({ initialItems }: { initialItems: GalleryProject[] }) {
  const [items, setItems] = useState(initialItems);
  const [fields, setFields] = useState<ProjectFields>(emptyFields);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      const reason = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "La requête a échoué.";
      throw new Error(reason);
    }
    return data as T;
  }

  async function edit(item: GalleryProject) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const images = await send<ProjectImage[]>(`/api/admin/gallery/${item.id}/images`, "GET");
      setEditingId(item.id);
      setFields({
        title: item.title,
        category: item.category,
        description: item.description || item.note,
        coverImage: item.image,
        images: images.map((image) => ({ ...image, localId: image.id })),
      });
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Impossible de charger les images du projet.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setEditingId(null);
    setFields(emptyFields);
  }

  async function addImages(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const image = await compressImage(file);
        const entry = {
          localId: crypto.randomUUID(),
          id: "",
          image,
          note: "",
          sortOrder: 0,
        };
        setFields((current) => ({ ...current, images: [...current.images, entry] }));
      }
    } catch (imageError) {
      setError(imageError instanceof Error ? imageError.message : "Impossible de compresser une des images sélectionnées.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const projectData = {
        title: fields.title,
        category: fields.category,
        description: fields.description,
        coverImage: fields.coverImage,
      };
      const savedProject = await send<GalleryProject & { images?: ProjectImage[] }>(
        "/api/admin/gallery",
        editingId ? "PUT" : "POST",
        editingId ? { ...projectData, id: editingId } : projectData,
      );
      const projectId = savedProject.id;
      setEditingId(projectId);
      setItems((current) => {
        const project = { ...savedProject, image: fields.coverImage, imageCount: current.find((item) => item.id === projectId)?.imageCount ?? 0 };
        return current.some((item) => item.id === projectId)
          ? current.map((item) => item.id === projectId ? project : item)
          : [...current, project];
      });

      const persistedImages = [...fields.images];
      for (let index = 0; index < persistedImages.length; index += 1) {
        const image = persistedImages[index];
        const imageUrl = `/api/admin/gallery/${projectId}/images`;
        if (image.id) {
          await send<{ ok: boolean }>(imageUrl, "PATCH", { id: image.id, note: image.note });
        } else {
          const created = await send<ProjectImage>(imageUrl, "POST", { image: image.image, note: image.note });
          persistedImages[index] = { ...created, localId: created.id };
          setFields((current) => ({ ...current, images: [...persistedImages] }));
        }
      }
      if (persistedImages.length) {
        await send<{ ok: boolean }>(`/api/admin/gallery/${projectId}/images`, "PUT", { order: persistedImages.map((image) => image.id) });
      }
      setItems((current) => current.map((item) => item.id === projectId ? { ...item, imageCount: persistedImages.length } : item));
      reset();
      setMessage("Projet enregistré.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer le projet.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(id: string) {
    if (!window.confirm("Supprimer ce projet et toutes ses images ?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await send<{ ok: boolean }>("/api/admin/gallery", "DELETE", { id });
      setItems((current) => current.filter((item) => item.id !== id));
      if (editingId === id) reset();
      setMessage("Projet supprimé.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer le projet.");
    } finally {
      setBusy(false);
    }
  }

  async function removeImage(image: ProjectFields["images"][number]) {
    if (!image.id) {
      setFields((current) => ({ ...current, images: current.images.filter((item) => item.localId !== image.localId) }));
      return;
    }
    if (!editingId || !window.confirm("Supprimer cette image du projet ?")) return;
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>(`/api/admin/gallery/${editingId}/images`, "DELETE", { id: image.id });
      setFields((current) => ({ ...current, images: current.images.filter((item) => item.id !== image.id) }));
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer l’image.");
    } finally {
      setBusy(false);
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= fields.images.length) return;
    const images = [...fields.images];
    [images[index], images[target]] = [images[target], images[index]];
    setFields((current) => ({ ...current, images }));
  }

  async function moveProject(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>("/api/admin/gallery", "PUT", { order: reordered.map((item) => item.id) });
      setItems(reordered);
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Impossible de modifier l’ordre des projets.");
    } finally {
      setBusy(false);
    }
  }

  const updateText = (field: "title" | "category" | "description", value: string) =>
    setFields((current) => ({ ...current, [field]: value }));

  return <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
    <section>
      <h2 className="mb-5 text-2xl">Projets ({items.length})</h2>
      <div className="space-y-3">
        {items.map((item, index) => <article key={item.id} className="glass flex gap-4 rounded-lg p-4">
          <div role="img" aria-label={item.title} className="h-24 w-28 shrink-0 rounded bg-cover bg-center" style={{ backgroundImage: `url("${item.image}")` }} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.title}</p>
            <p className="mt-1 text-xs text-white/50">{item.category} · {item.imageCount} images</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button type="button" disabled={busy || index === 0} onClick={() => void moveProject(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
              <button type="button" disabled={busy || index === items.length - 1} onClick={() => void moveProject(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
              <button type="button" disabled={busy} onClick={() => void edit(item)} className="button-ghost !px-3 !py-2">Modifier</button>
              <button type="button" disabled={busy} onClick={() => void removeProject(item.id)} className="button-ghost !px-3 !py-2">Supprimer</button>
            </div>
          </div>
        </article>)}
        {!items.length && <p className="text-sm text-white/50">La galerie est vide. Créez votre premier projet.</p>}
      </div>
    </section>

    <form onSubmit={save} className="glass h-fit space-y-5 rounded-lg p-6">
      <h2 className="text-2xl">{editingId ? "Modifier un projet" : "Créer un projet"}</h2>
      <label className="block text-sm">Titre<input required maxLength={120} value={fields.title} onChange={(event) => updateText("title", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Catégorie<input required list="gallery-categories" maxLength={80} value={fields.category} onChange={(event) => updateText("category", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /><datalist id="gallery-categories"><option value="Graphic design" /><option value="Programmation" /><option value="Branding" />{Array.from(new Set(items.map((item) => item.category))).map((category) => <option key={category} value={category} />)}</datalist></label>
      <label className="block text-sm">Description<textarea maxLength={5000} rows={4} value={fields.description} onChange={(event) => updateText("description", event.target.value)} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
      <label className="block text-sm">Image de couverture (JPG, PNG ou WebP, max. 900 Ko)<input type="file" accept="image/jpeg,image/png,image/webp" required={!fields.coverImage} onChange={async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setError("");
        try {
          const coverImage = await compressImage(file);
          setFields((current) => ({ ...current, coverImage }));
        } catch (imageError) {
          setError(imageError instanceof Error ? imageError.message : "Impossible de compresser cette image.");
        }
      }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
      {fields.coverImage && <div role="img" aria-label="Aperçu de la couverture" className="h-48 rounded border border-white/10 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${fields.coverImage}")` }} />}
      <label className="block text-sm">Ajouter des images au projet (sélection multiple)<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => { void addImages(event.target.files); event.currentTarget.value = ""; }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
      {fields.images.length > 0 && <div className="space-y-3">
        <h3 className="text-sm text-white/65">Images du projet ({fields.images.length})</h3>
        {fields.images.map((image, index) => <div key={image.localId} className="glass rounded-lg p-3">
          <div className="flex items-start gap-3">
            <div role="img" aria-label={`Image ${index + 1}`} className="h-20 w-24 shrink-0 rounded bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${image.image}")` }} />
            <div className="min-w-0 flex-1 space-y-2">
              <label className="block text-xs text-white/60">Note facultative<textarea maxLength={240} rows={2} value={image.note} onChange={(event) => setFields((current) => ({ ...current, images: current.images.map((entry) => entry.localId === image.localId ? { ...entry, note: event.target.value } : entry) }))} className="mt-1 w-full rounded border border-white/15 bg-transparent p-2" /></label>
              <div className="flex flex-wrap gap-2 text-xs">
                <button type="button" disabled={busy || index === 0} onClick={() => moveImage(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
                <button type="button" disabled={busy || index === fields.images.length - 1} onClick={() => moveImage(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
                <button type="button" disabled={busy} onClick={() => void removeImage(image)} className="button-ghost !px-3 !py-2">Supprimer</button>
              </div>
            </div>
          </div>
        </div>)}
      </div>}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {message && <p role="status" className="text-sm text-white/65">{message}</p>}
      <div className="flex flex-wrap gap-3"><button className="button-primary" disabled={busy || !fields.coverImage || !fields.title.trim() || !fields.category.trim()}>{busy ? "Enregistrement…" : editingId ? "Enregistrer le projet" : "Créer le projet"}</button>{editingId && <button type="button" className="button-ghost" onClick={reset}>Annuler</button>}</div>
    </form>
  </div>;
}
