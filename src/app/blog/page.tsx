import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { articles } from "@/lib/content";
import { LocalizedText } from "@/components/site-preferences";

export const metadata: Metadata = { title: "Journal", description: "Notes autour du design, du digital et de la création." };

export default function BlogPage() {
  return <section className="container-wide min-h-screen pb-24 pt-36">
    <p className="eyebrow mb-6"><LocalizedText french="Journal · Notes & réflexions" english="Journal · Notes & reflections" /></p><h1 className="display mb-14 text-6xl md:text-8xl"><LocalizedText french="L’atelier" english="The open" /><br /><span className="text-white/35"><LocalizedText french="ouvert." english="studio." /></span></h1>
    <div className="ml-auto max-w-4xl">{articles.map((article) => <Link href={`/blog/${article.slug}`} key={article.slug} className="group grid gap-4 border-t border-white/10 py-7 sm:grid-cols-[120px_1fr_auto] sm:items-center"><span className="text-xs text-white/40">{article.date}</span><div><p className="eyebrow mb-3"><LocalizedText french={article.category} /></p><h2 className="text-2xl tracking-tight transition group-hover:text-accent"><LocalizedText french={article.title} /></h2></div><span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15"><ArrowUpRight size={15} /></span></Link>)}</div>
    <p className="mt-10 text-xs text-white/40"><LocalizedText french="Les articles détaillés et les commentaires seront activés avec le CMS et le stockage de contenu." /></p>
  </section>;
}
