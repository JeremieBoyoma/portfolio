import Link from "next/link";
import { Check } from "lucide-react";
import { LocalizedText } from "@/components/site-preferences";

export default function CheckoutSuccessPage() {
  return <section className="container-wide grid min-h-[75vh] place-items-center pt-24"><div className="max-w-lg text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-[var(--accent-contrast)]"><Check size={24} /></span><p className="eyebrow mt-7"><LocalizedText french="Paiement transmis" /></p><h1 className="display mt-3 text-5xl"><LocalizedText french="Merci pour votre confiance." /></h1><p className="mt-5 text-sm leading-7 text-white/55"><LocalizedText french="Stripe confirme le paiement de façon sécurisée. La commande sera enregistrée après réception du webhook." /></p><Link className="button-ghost mt-8" href="/"><LocalizedText french="Retour à l’accueil" /></Link></div></section>;
}
