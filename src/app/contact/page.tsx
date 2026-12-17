import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { LocalizedText } from "@/components/site-preferences";
import { getContactContent } from "@/lib/contact-content";

export const metadata: Metadata = { title: "Contact", description: "Parlons de votre prochain projet créatif." };

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const content = await getContactContent();
  const whatsappNumber = content.whatsapp.replace(/\D/g, "");
  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Contact · À votre écoute" english="Contact · Here to listen" /></p>
    {(content.titleLine1 || content.titleLine2) && <h1 className="display text-6xl md:text-8xl">{content.titleLine1}{content.titleLine1 && content.titleLine2 && <br />}{content.titleLine2 && <span className="text-white/35">{content.titleLine2}</span>}</h1>}
    <div className="mt-14 grid gap-14 border-t border-white/10 pt-10 md:grid-cols-[.75fr_1.25fr]">
      <aside className="space-y-8">
        {content.intro && <p className="max-w-sm text-sm leading-7 text-white/55">{content.intro}</p>}
        {content.email && <a className="flex items-center gap-3 text-sm" href={`mailto:${content.email}`}><Mail size={17} className="text-accent" /> {content.email} <ArrowUpRight size={13} /></a>}
        {content.phone && <a className="flex items-center gap-3 text-sm text-white/55" href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}>{content.phone}</a>}
        {content.whatsapp && whatsappNumber && <a className="inline-flex items-center gap-3 text-sm text-white/55" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp · {content.whatsapp} <ArrowUpRight size={13} /></a>}
        {content.city && <p className="flex items-center gap-3 text-sm text-white/55"><MapPin size={17} className="text-accent" /> {content.city}</p>}
        {content.city && <div className="overflow-hidden rounded-sm border border-white/10"><iframe title={`Carte de ${content.city}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(content.city)}&t=&z=11&ie=UTF8&iwloc=&output=embed`} width="100%" height="210" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>}
      </aside>
      <ContactForm />
    </div>
  </section>;
}
