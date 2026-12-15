import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Espace client" };

export default async function ClientPage() {
  const session = await getSession();
  if (!session || session.role !== "CLIENT") redirect("/admin/login");
  return <section className="container-wide min-h-[80vh] pb-24 pt-36"><p className="eyebrow mb-4"><LocalizedText french="Espace client" /></p><h1 className="display text-5xl md:text-7xl"><LocalizedText french="Bonjour" /><span className="text-accent">.</span></h1><div className="glass mt-10 p-8"><p className="text-sm text-white/55"><LocalizedText french="Votre compte est prêt. Les commandes, fichiers, factures et messages seront disponibles lorsque le portail client sera activé." /></p></div></section>;
}
