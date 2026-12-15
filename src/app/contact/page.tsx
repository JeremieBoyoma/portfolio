import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Contact", description: "Parlons de votre prochain projet créatif." };

export default function ContactPage() {
  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Contact · À votre écoute" english="Contact · Here to listen" /></p><h1 className="display text-6xl md:text-8xl"><LocalizedText french="Une idée" english="An idea" /><br /><span className="text-white/35"><LocalizedText french="en tête ?" english="in mind?" /></span></h1>
    <div className="mt-14 grid gap-14 border-t border-white/10 pt-10 md:grid-cols-[.75fr_1.25fr]">
      <aside className="space-y-8"><p className="max-w-sm text-sm leading-7 text-white/55"><LocalizedText french="Racontez-moi où vous voulez aller. Je reviens vers vous sous deux jours ouvrés pour en parler." /></p><a className="flex items-center gap-3 text-sm" href="mailto:hello@jeremieboyoma.com"><Mail size={17} className="text-accent" /> hello@jeremieboyoma.com <ArrowUpRight size={13} /></a><p className="flex items-center gap-3 text-sm text-white/55"><MapPin size={17} className="text-accent" /> <LocalizedText french="Paris, France · Disponible partout" english="Paris, France · Available worldwide" /></p><a className="inline-flex items-center gap-3 text-sm text-white/55" href="https://wa.me/" target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={13} /></a><div className="overflow-hidden rounded-sm border border-white/10"><iframe title="Carte de Paris" src="https://maps.google.com/maps?q=Paris%2C%20France&t=&z=11&ie=UTF8&iwloc=&output=embed" width="100%" height="210" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></aside>
      <ContactForm />
    </div>
  </section>;
}
