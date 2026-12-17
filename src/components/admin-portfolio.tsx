"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";

type PortfolioDomain = {
  id: string;
  name: string;
  description: string;
  coverImage: string | null;
  visible: boolean;
  sortOrder: number;
  projectCount: number;
};
type GalleryImage = {
  id: string;
  image: string;
  title: string;
  note: string;
  date: string | null;
  sortOrder: number;
};
type ProjectImage = GalleryImage & { localId: string };
type PortfolioProject = {
  id: string;
  title: string;
  note: string;
  description: string;
  category: string;
  image: string;
  domainId: string | null;
  sortOrder: number;
  imageCount: number;
};
type DomainFields = { name: string; description: string; coverImage: string; visible: boolean };
type ProjectFields = {
  title: string;
  description: string;
  domainId: string;
  coverImage: string;
  images: ProjectImage[];
};

const emptyDomain: DomainFields = { name: "", description: "", coverImage: "", visible: true };
const emptyProject = (domainId: string): ProjectFields => ({ title: "", description: "", domainId, coverImage: "", images: [] });

export function AdminPortfolio({
  initialDomains,
  initialProjects,
}: {
  initialDomains: PortfolioDomain[];
  initialProjects: PortfolioProject[];
}) {
  const [domains, setDomains] = useState(initialDomains);
  const [projects, setProjects] = useState(initialProjects);
  const [selectedDomainId, setSelectedDomainId] = useState(initialDomains[0]?.id ?? "");
  const [domainFields, setDomainFields] = useState<DomainFields>(emptyDomain);
  const [editingDomainId, setEditingDomainId] = useState<string | null>(null);
  const [projectFields, setProjectFields] = useState<ProjectFields>(() => emptyProject(initialDomains[0]?.id ?? ""));
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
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

  function resetDomain() {
    setEditingDomainId(null);
    setDomainFields(emptyDomain);
  }

  function resetProject() {
    setEditingProjectId(null);
    setProjectFields(emptyProject(selectedDomainId));
  }

  async function saveDomain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const saved = await send<PortfolioDomain & { _count?: { projects: number } }>(
        "/api/admin/domains",
        editingDomainId ? "PUT" : "POST",
        editingDomainId ? { ...domainFields, id: editingDomainId } : domainFields,
      );
      const domain = { ...saved, projectCount: saved._count?.projects ?? domains.find((item) => item.id === saved.id)?.projectCount ?? 0 };
      setDomains((current) => current.some((item) => item.id === domain.id)
        ? current.map((item) => item.id === domain.id ? domain : item)
        : [...current, domain]);
      setProjects((current) => current.map((project) => project.domainId === domain.id
        ? { ...project, category: domain.name }
        : project));
      if (!editingDomainId) {
        setSelectedDomainId(domain.id);
        setProjectFields((current) => ({ ...current, domainId: domain.id }));
      }
      resetDomain();
      setMessage("Domaine enregistré.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer le domaine.");
    } finally {
      setBusy(false);
    }
  }

  async function moveDomain(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= domains.length) return;
    const reordered = [...domains];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>("/api/admin/domains", "PUT", { order: reordered.map((domain) => domain.id) });
      setDomains(reordered);
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Impossible de modifier l’ordre des domaines.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleDomain(domain: PortfolioDomain) {
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>("/api/admin/domains", "PATCH", { id: domain.id, visible: !domain.visible });
      setDomains((current) => current.map((item) => item.id === domain.id ? { ...item, visible: !item.visible } : item));
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Impossible de modifier la visibilité du domaine.");
    } finally {
      setBusy(false);
    }
  }

  async function removeDomain(domain: PortfolioDomain) {
    if (domain.projectCount || !window.confirm(`Supprimer le domaine « ${domain.name} » ?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await send<{ ok: boolean }>("/api/admin/domains", "DELETE", { id: domain.id });
      const remaining = domains.filter((item) => item.id !== domain.id);
      setDomains(remaining);
      if (selectedDomainId === domain.id) {
        const nextId = remaining[0]?.id ?? "";
        setSelectedDomainId(nextId);
        setProjectFields(emptyProject(nextId));
        setEditingProjectId(null);
      }
      if (editingDomainId === domain.id) resetDomain();
      setMessage("Domaine supprimé.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer le domaine.");
    } finally {
      setBusy(false);
    }
  }

  async function editProject(project: PortfolioProject) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const images = await send<GalleryImage[]>(`/api/admin/gallery/${project.id}/images`, "GET");
      setEditingProjectId(project.id);
      setSelectedDomainId(project.domainId ?? "");
      setProjectFields({
        title: project.title,
        description: project.description || project.note,
        domainId: project.domainId ?? "",
        coverImage: project.image,
        images: images.map((image) => ({ ...image, date: image.date?.slice(0, 10) ?? null, localId: image.id })),
      });
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Impossible de charger la galerie du projet.");
    } finally {
      setBusy(false);
    }
  }

  async function addImages(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const image = await compressImage(file);
        const entry: ProjectImage = {
          localId: crypto.randomUUID(),
          id: "",
          image,
          title: "",
          note: "",
          date: null,
          sortOrder: 0,
        };
        setProjectFields((current) => ({ ...current, images: [...current.images, entry] }));
      }
    } catch (imageError) {
      setError(imageError instanceof Error ? imageError.message : "Impossible de traiter une des images sélectionnées.");
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = {
        title: projectFields.title,
        description: projectFields.description,
        domainId: projectFields.domainId,
        coverImage: projectFields.coverImage,
      };
      const saved = await send<PortfolioProject>(
        "/api/admin/gallery",
        editingProjectId ? "PUT" : "POST",
        editingProjectId ? { ...data, id: editingProjectId } : data,
      );
      const current = projects.find((item) => item.id === saved.id);
      const savedProject = { ...saved, imageCount: current?.imageCount ?? 0 };
      setProjects((items) => items.some((item) => item.id === saved.id)
        ? items.map((item) => item.id === saved.id ? savedProject : item)
        : [...items, savedProject]);
      if (!current) {
        setDomains((items) => items.map((domain) => domain.id === saved.domainId ? { ...domain, projectCount: domain.projectCount + 1 } : domain));
      } else if (current.domainId !== saved.domainId) {
        setDomains((items) => items.map((domain) => {
          if (domain.id === current.domainId) return { ...domain, projectCount: Math.max(0, domain.projectCount - 1) };
          if (domain.id === saved.domainId) return { ...domain, projectCount: domain.projectCount + 1 };
          return domain;
        }));
      }
      setEditingProjectId(saved.id);

      const persistedImages = [...projectFields.images];
      for (let index = 0; index < persistedImages.length; index += 1) {
        const image = persistedImages[index];
        const imageUrl = `/api/admin/gallery/${saved.id}/images`;
        const imageText = { title: image.title, note: image.note, date: image.date || null };
        if (image.id) {
          await send<{ ok: boolean }>(imageUrl, "PATCH", { id: image.id, ...imageText });
        } else {
          const created = await send<GalleryImage>(imageUrl, "POST", { image: image.image, ...imageText });
          persistedImages[index] = { ...created, date: created.date?.slice(0, 10) ?? null, localId: created.id };
          setProjectFields((currentFields) => ({ ...currentFields, images: [...persistedImages] }));
        }
      }
      if (persistedImages.length) {
        await send<{ ok: boolean }>(`/api/admin/gallery/${saved.id}/images`, "PUT", { order: persistedImages.map((image) => image.id) });
      }
      setProjects((items) => items.map((item) => item.id === saved.id ? { ...item, imageCount: persistedImages.length } : item));
      resetProject();
      setMessage("Projet et galerie enregistrés.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d’enregistrer le projet ou sa galerie.");
    } finally {
      setBusy(false);
    }
  }

  async function moveProject(index: number, direction: -1 | 1) {
    const currentProjects = projects
      .filter((project) => project.domainId === selectedDomainId)
      .sort((left, right) => left.sortOrder - right.sortOrder);
    const target = index + direction;
    if (target < 0 || target >= currentProjects.length) return;
    const reordered = [...currentProjects];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>("/api/admin/gallery", "PUT", {
        domainId: selectedDomainId,
        order: reordered.map((project) => project.id),
      });
      const positions = new Map(reordered.map((project, sortOrder) => [project.id, sortOrder]));
      setProjects((items) => items.map((project) => positions.has(project.id)
        ? { ...project, sortOrder: positions.get(project.id)! }
        : project));
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Impossible de modifier l’ordre des projets.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project: PortfolioProject) {
    if (!window.confirm(`Supprimer le projet « ${project.title} » et sa galerie ?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await send<{ ok: boolean }>("/api/admin/gallery", "DELETE", { id: project.id });
      setProjects((current) => current.filter((item) => item.id !== project.id));
      setDomains((current) => current.map((domain) => domain.id === project.domainId
        ? { ...domain, projectCount: Math.max(0, domain.projectCount - 1) }
        : domain));
      if (editingProjectId === project.id) resetProject();
      setMessage("Projet et galerie supprimés.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer le projet.");
    } finally {
      setBusy(false);
    }
  }

  async function removeImage(image: ProjectImage) {
    if (!image.id) {
      setProjectFields((current) => ({ ...current, images: current.images.filter((item) => item.localId !== image.localId) }));
      return;
    }
    if (!editingProjectId || !window.confirm("Supprimer cette image de la galerie ?")) return;
    setBusy(true);
    setError("");
    try {
      await send<{ ok: boolean }>(`/api/admin/gallery/${editingProjectId}/images`, "DELETE", { id: image.id });
      setProjectFields((current) => ({ ...current, images: current.images.filter((item) => item.id !== image.id) }));
      setProjects((current) => current.map((project) => project.id === editingProjectId
        ? { ...project, imageCount: Math.max(0, project.imageCount - 1) }
        : project));
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Impossible de supprimer l’image.");
    } finally {
      setBusy(false);
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projectFields.images.length) return;
    const images = [...projectFields.images];
    [images[index], images[target]] = [images[target], images[index]];
    setProjectFields((current) => ({ ...current, images }));
  }

  const selectedProjects = projects
    .filter((project) => project.domainId === selectedDomainId)
    .sort((left, right) => left.sortOrder - right.sortOrder);

  return <section className="mt-10 space-y-14">
    <div className="border-t border-white/10 pt-10">
      <h2 className="mb-2 text-2xl">Domaines ({domains.length})</h2>
      <p className="mb-6 text-sm text-white/50">Les catégories de projets existantes ont été reprises comme domaines.</p>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
        <div className="space-y-3">
          {domains.map((domain, index) => <article key={domain.id} className="glass flex gap-4 rounded-lg p-4">
            {domain.coverImage && <div role="img" aria-label={domain.name} className="h-24 w-28 shrink-0 rounded bg-cover bg-center" style={{ backgroundImage: `url("${domain.coverImage}")` }} />}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{domain.name}</p>
              <p className="mt-1 text-xs text-white/50">{domain.projectCount} projet(s) · {domain.visible ? "Visible" : "Masqué"}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <button type="button" disabled={busy || index === 0} onClick={() => void moveDomain(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
                <button type="button" disabled={busy || index === domains.length - 1} onClick={() => void moveDomain(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
                <button type="button" disabled={busy} onClick={() => { setEditingDomainId(domain.id); setDomainFields({ name: domain.name, description: domain.description, coverImage: domain.coverImage ?? "", visible: domain.visible }); setError(""); setMessage(""); }} className="button-ghost !px-3 !py-2">Modifier</button>
                <button type="button" disabled={busy} onClick={() => void toggleDomain(domain)} className="button-ghost !px-3 !py-2">{domain.visible ? "Masquer" : "Afficher"}</button>
                <button type="button" disabled={busy || domain.projectCount > 0} onClick={() => void removeDomain(domain)} className="button-ghost !px-3 !py-2">Supprimer</button>
              </div>
            </div>
          </article>)}
          {!domains.length && <p className="text-sm text-white/50">Aucun domaine. Créez-en un pour commencer.</p>}
        </div>

        <form onSubmit={saveDomain} className="glass h-fit space-y-5 rounded-lg p-6">
          <h3 className="text-xl">{editingDomainId ? "Modifier un domaine" : "Ajouter un domaine"}</h3>
          <label className="block text-sm">Nom<input required maxLength={80} value={domainFields.name} onChange={(event) => setDomainFields((current) => ({ ...current, name: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
          <label className="block text-sm">Description<textarea maxLength={5000} rows={4} value={domainFields.description} onChange={(event) => setDomainFields((current) => ({ ...current, description: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
          <label className="block text-sm">Couverture (JPG, PNG ou WebP, max. 900 Ko)<input type="file" accept="image/jpeg,image/png,image/webp" required={!domainFields.coverImage} onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setError("");
            try {
              const coverImage = await compressImage(file);
              setDomainFields((current) => ({ ...current, coverImage }));
            } catch (imageError) {
              setError(imageError instanceof Error ? imageError.message : "Impossible de traiter cette couverture.");
            }
          }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
          {domainFields.coverImage && <div role="img" aria-label="Aperçu de la couverture" className="aspect-[4/3] rounded bg-cover bg-center" style={{ backgroundImage: `url("${domainFields.coverImage}")` }} />}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={domainFields.visible} onChange={(event) => setDomainFields((current) => ({ ...current, visible: event.target.checked }))} />Visible sur le portfolio</label>
          <div className="flex flex-wrap gap-3">
            <button className="button-primary" disabled={busy || !domainFields.name.trim() || !domainFields.coverImage}>{busy ? "Enregistrement…" : editingDomainId ? "Enregistrer le domaine" : "Ajouter le domaine"}</button>
            {editingDomainId && <button type="button" className="button-ghost" onClick={resetDomain}>Annuler</button>}
          </div>
        </form>
      </div>
    </div>

    <div className="border-t border-white/10 pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-2xl">Projets et galeries</h2><p className="mt-2 text-sm text-white/50">Sélectionnez un domaine pour gérer ses projets.</p></div>
        <label className="text-sm">Domaine<select value={selectedDomainId} onChange={(event) => { setSelectedDomainId(event.target.value); setProjectFields(emptyProject(event.target.value)); setEditingProjectId(null); }} className="ml-3 rounded border border-white/15 bg-[#151515] p-3" disabled={!domains.length}>
          {!domains.length && <option value="">Aucun domaine</option>}
          {domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
        </select></label>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
        <section>
          <div className="space-y-3">
            {selectedProjects.map((project, index) => <article key={project.id} className="glass flex gap-4 rounded-lg p-4">
              <div role="img" aria-label={project.title} className="h-24 w-28 shrink-0 rounded bg-cover bg-center" style={{ backgroundImage: `url("${project.image}")` }} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{project.title}</p>
                <p className="mt-1 text-xs text-white/50">{project.imageCount} image(s)</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <button type="button" disabled={busy || index === 0} onClick={() => void moveProject(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
                  <button type="button" disabled={busy || index === selectedProjects.length - 1} onClick={() => void moveProject(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
                  <button type="button" disabled={busy} onClick={() => void editProject(project)} className="button-ghost !px-3 !py-2">Modifier / galerie</button>
                  <button type="button" disabled={busy} onClick={() => void removeProject(project)} className="button-ghost !px-3 !py-2">Supprimer</button>
                </div>
              </div>
            </article>)}
            {!selectedProjects.length && <p className="text-sm text-white/50">Ce domaine ne contient pas encore de projet.</p>}
          </div>
        </section>

        <form onSubmit={saveProject} className="glass h-fit space-y-5 rounded-lg p-6">
          <h3 className="text-xl">{editingProjectId ? "Modifier un projet et sa galerie" : "Créer un projet"}</h3>
          <label className="block text-sm">Titre<input required maxLength={120} value={projectFields.title} onChange={(event) => setProjectFields((current) => ({ ...current, title: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
          <label className="block text-sm">Domaine<select required value={projectFields.domainId} onChange={(event) => setProjectFields((current) => ({ ...current, domainId: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-[#151515] p-3" disabled={!domains.length}>
            {domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
          </select></label>
          <label className="block text-sm">Description<textarea maxLength={5000} rows={4} value={projectFields.description} onChange={(event) => setProjectFields((current) => ({ ...current, description: event.target.value }))} className="mt-2 w-full rounded border border-white/15 bg-transparent p-3" /></label>
          <label className="block text-sm">Couverture du projet (JPG, PNG ou WebP, max. 900 Ko)<input type="file" accept="image/jpeg,image/png,image/webp" required={!projectFields.coverImage} onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setError("");
            try {
              const coverImage = await compressImage(file);
              setProjectFields((current) => ({ ...current, coverImage }));
            } catch (imageError) {
              setError(imageError instanceof Error ? imageError.message : "Impossible de traiter cette couverture.");
            }
          }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
          {projectFields.coverImage && <div role="img" aria-label="Aperçu de la couverture du projet" className="aspect-[4/3] rounded bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${projectFields.coverImage}")` }} />}
          <label className="block text-sm">Ajouter plusieurs images à la galerie<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => { void addImages(event.target.files); event.currentTarget.value = ""; }} className="mt-2 block w-full text-xs text-white/65 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
          {projectFields.images.length > 0 && <div className="space-y-3">
            <h4 className="text-sm text-white/65">Étapes de la galerie ({projectFields.images.length})</h4>
            {projectFields.images.map((image, index) => <div key={image.localId} className="glass rounded-lg p-3">
              <div className="flex items-start gap-3">
                <div role="img" aria-label={image.title || `Image ${index + 1}`} className="h-20 w-24 shrink-0 rounded bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${image.image}")` }} />
                <div className="min-w-0 flex-1 space-y-2">
                  <label className="block text-xs text-white/60">Titre d’étape (facultatif)<input maxLength={160} value={image.title} onChange={(event) => setProjectFields((current) => ({ ...current, images: current.images.map((entry) => entry.localId === image.localId ? { ...entry, title: event.target.value } : entry) }))} className="mt-1 w-full rounded border border-white/15 bg-transparent p-2" /></label>
                  <label className="block text-xs text-white/60">Note (facultative)<textarea maxLength={5000} rows={2} value={image.note} onChange={(event) => setProjectFields((current) => ({ ...current, images: current.images.map((entry) => entry.localId === image.localId ? { ...entry, note: event.target.value } : entry) }))} className="mt-1 w-full rounded border border-white/15 bg-transparent p-2" /></label>
                  <label className="block text-xs text-white/60">Date (facultative)<input type="date" value={image.date ?? ""} onChange={(event) => setProjectFields((current) => ({ ...current, images: current.images.map((entry) => entry.localId === image.localId ? { ...entry, date: event.target.value || null } : entry) }))} className="mt-1 rounded border border-white/15 bg-transparent p-2" /></label>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button type="button" disabled={busy || index === 0} onClick={() => moveImage(index, -1)} className="button-ghost !px-3 !py-2">Monter</button>
                    <button type="button" disabled={busy || index === projectFields.images.length - 1} onClick={() => moveImage(index, 1)} className="button-ghost !px-3 !py-2">Descendre</button>
                    <button type="button" disabled={busy} onClick={() => void removeImage(image)} className="button-ghost !px-3 !py-2">Supprimer</button>
                  </div>
                </div>
              </div>
            </div>)}
          </div>}
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {message && <p role="status" className="text-sm text-white/65">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <button className="button-primary" disabled={busy || !domains.length || !projectFields.domainId || !projectFields.coverImage || !projectFields.title.trim()}>{busy ? "Enregistrement…" : editingProjectId ? "Enregistrer le projet" : "Créer le projet"}</button>
            {editingProjectId && <button type="button" className="button-ghost" onClick={resetProject}>Annuler</button>}
          </div>
        </form>
      </div>
    </div>
    {(error || message) && <div aria-live="polite">{error && <p role="alert" className="text-sm text-red-400">{error}</p>}{message && <p role="status" className="text-sm text-white/65">{message}</p>}</div>}
  </section>;
}
