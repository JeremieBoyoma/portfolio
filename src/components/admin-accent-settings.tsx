"use client";

import { useEffect, useState } from "react";
import { accentOptions, isAccent, useSitePreferences, type Accent } from "@/components/site-preferences";

export function AdminAccentSettings() {
  const { setAccent, t } = useSitePreferences();
  const [selectedAccent, setSelectedAccent] = useState<Accent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAccent = async () => {
      try {
        const response = await fetch("/api/site-settings/accent");
        if (!response.ok) throw new Error(`Accent request failed with status ${response.status}`);
        const data: unknown = await response.json();
        if (!data || typeof data !== "object" || !("accent" in data) || !isAccent(data.accent)) {
          throw new Error("Accent response was invalid");
        }
        if (active) setSelectedAccent(data.accent);
      } catch (loadError) {
        console.error("Could not load the site accent setting", loadError);
        if (active) setError("Impossible de charger la couleur du site.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadAccent();
    return () => { active = false; };
  }, []);

  const saveAccent = async () => {
    if (!selectedAccent) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/site-settings/accent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accent: selectedAccent }),
      });
      if (!response.ok) throw new Error(`Accent update failed with status ${response.status}`);
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("accent" in data) || !isAccent(data.accent)) {
        throw new Error("Accent response was invalid");
      }
      setSelectedAccent(data.accent);
      setAccent(data.accent);
      setSaved(true);
    } catch (saveError) {
      console.error("Could not save the site accent setting", saveError);
      setError("Impossible d’enregistrer la couleur.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="glass mt-10 rounded-lg p-6 md:p-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">{t("Couleur du site")}</h2>
          <p className="mt-2 text-sm text-white/50">{t("Choisissez la couleur d’accent utilisée sur tout le site.")}</p>
        </div>
        <div className="flex items-center gap-3" role="group" aria-label={t("Couleur d’accent")}>
          {accentOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className="admin-accent-button"
              aria-label={t(option.label)}
              aria-pressed={selectedAccent === option.value}
              title={t(option.label)}
              disabled={loading || saving}
              onClick={() => { setSelectedAccent(option.value); setSaved(false); setError(""); }}
            >
              <span className="admin-accent-swatch" style={{ backgroundColor: option.color }} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <button className="button-primary" type="button" disabled={loading || saving || !selectedAccent} onClick={saveAccent}>
          {saving ? t("Enregistrement…") : t("Enregistrer la couleur")}
        </button>
        {saved && <p role="status" className="text-sm text-white/65">{t("Couleur enregistrée.")}</p>}
        {error && <p role="alert" className="text-sm text-red-400">{t(error)}</p>}
      </div>
    </section>
  );
}
