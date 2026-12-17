"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type EvolutionImage = { id: string; image: string; title: string; note: string; date: string | null };

function formatDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

export function GalleryEvolution({ images }: { images: EvolutionImage[] }) {
  const [selected, setSelected] = useState<EvolutionImage | null>(null);

  useEffect(() => {
    if (!selected) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  return <>
    <div className="space-y-12">
      {images.map((image, index) => <figure key={image.id} className="mx-auto w-full max-w-5xl">
        <button type="button" onClick={() => setSelected(image)} aria-label={`Agrandir ${image.title || `l’image ${index + 1}`}`} className="relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-black/20">
          <Image src={image.image} alt={image.title || `Étape ${index + 1}`} fill sizes="(max-width: 700px) 100vw, 90vw" unoptimized className="object-contain" />
        </button>
        {(image.title || image.note || image.date) && <figcaption className="pt-4">
          {(image.title || image.date) && <p className="text-sm font-medium">{image.title}{image.title && image.date ? " · " : ""}{formatDate(image.date)}</p>}
          {image.note && <p className="mt-2 text-sm leading-6 text-white/55">{image.note}</p>}
        </figcaption>}
      </figure>)}
    </div>
    {selected && <div role="dialog" aria-modal="true" aria-label={selected.title || "Image agrandie"} onClick={() => setSelected(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/95 p-4 sm:p-8">
      <button type="button" aria-label="Fermer l’image agrandie" onClick={() => setSelected(null)} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/60 text-white hover:bg-white/15">
        <X size={20} />
      </button>
      <div className="w-full max-w-7xl" onClick={(event) => event.stopPropagation()}>
        <div className="relative h-[72vh] w-full">
          <Image src={selected.image} alt={selected.title || "Image agrandie"} fill sizes="100vw" unoptimized className="object-contain" />
        </div>
        {(selected.title || selected.note || selected.date) && <div className="mx-auto mt-4 max-w-5xl">
          {(selected.title || selected.date) && <p className="font-medium">{selected.title}{selected.title && selected.date ? " · " : ""}{formatDate(selected.date)}</p>}
          {selected.note && <p className="mt-2 text-sm leading-6 text-white/60">{selected.note}</p>}
        </div>}
      </div>
    </div>}
  </>;
}
