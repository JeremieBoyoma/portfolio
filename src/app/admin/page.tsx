import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLogout } from "@/components/admin-logout";
import { AdminAccentSettings } from "@/components/admin-accent-settings";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Dashboard administrateur" };

export default async function AdminPage() {
  const session = await getSession();
  if (session?.role !== "ADMIN") redirect("/admin/login");
  const [orders, contacts, projects, services] = await Promise.all([
    prisma.order.count(),
    prisma.contact.count({ where: { archived: false } }),
    prisma.project.count(),
    prisma.service.count(),
  ]);
  const stats = [{ label: "Commandes", value: orders }, { label: "Messages à traiter", value: contacts }, { label: "Projets", value: projects }, { label: "Services", value: services }];
  return <section className="container-wide min-h-[80vh] pb-24 pt-36">
    <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow mb-4"><LocalizedText french="Espace privé · " />{session.email}</p><h1 className="display text-5xl md:text-7xl">Dashboard<span className="text-accent">.</span></h1></div><div className="flex items-center gap-3"><Link className="button-primary" href="/admin/contenu">Gérer le contenu</Link><AdminLogout /></div></div>
    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map((stat) => <div key={stat.label} className="glass p-6"><p className="text-xs text-white/50"><LocalizedText french={stat.label} /></p><p className="mt-4 text-4xl">{stat.value}</p></div>)}</div>
    <AdminAccentSettings />
    <div className="mt-10 grid gap-8 md:grid-cols-2"><div className="border-t border-white/10 pt-6"><h2 className="text-xl"><LocalizedText french="Commandes récentes" english="Recent orders" /></h2><p className="mt-4 text-sm leading-6 text-white/45"><LocalizedText french="Les commandes confirmées par Stripe apparaîtront ici." /></p></div><div className="border-t border-white/10 pt-6"><h2 className="text-xl"><LocalizedText french="Messages" /></h2><p className="mt-4 text-sm leading-6 text-white/45"><LocalizedText french="Les messages reçus apparaîtront ici dès qu'une boîte de réception admin sera disponible." /></p></div></div>
    <p className="mt-12 border-t border-white/10 pt-5 text-xs leading-6 text-white/40"><LocalizedText french="La gestion des projets, messages, témoignages et articles n'est pas encore disponible ici ; seuls les réglages de couleur peuvent être modifiés." /></p>
  </section>;
}
