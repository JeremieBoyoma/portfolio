import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin-login-form";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Connexion administrateur" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.role === "ADMIN") redirect("/admin");
  return <section className="container-wide grid min-h-[80vh] place-items-center pt-24"><div className="glass w-full max-w-md p-8 md:p-10"><p className="eyebrow mb-4"><LocalizedText french="Espace sécurisé" /></p><h1 className="display text-4xl"><LocalizedText french="Administration" english="Admin" /></h1><p className="mt-4 text-sm text-white/50"><LocalizedText french="Connectez-vous avec les identifiants administrateur configurés sur le serveur." /></p><div className="mt-8"><AdminLoginForm /></div></div></section>;
}
