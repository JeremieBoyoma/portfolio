"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useSitePreferences } from "@/components/site-preferences";

export function CheckoutButton({ serviceId, serviceName }: { serviceId: string; serviceName: string }) {
  const { t } = useSitePreferences();
  const [error, setError] = useState("");
  async function checkout() {
    setError("");
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId }),
      });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error ?? t("Le paiement est indisponible."));
      window.location.assign(data.url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : `${t("Impossible de commander")} ${t(serviceName)}.`);
    }
  }
  return <div><button onClick={checkout} className="button-ghost">{t("Commander")} <ArrowUpRight size={14} /></button>{error && <p role="alert" className="mt-2 max-w-xs text-xs text-red-300">{error}</p>}</div>;
}
