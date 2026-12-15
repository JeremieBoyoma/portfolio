import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "@/lib/content";
import { LocalizedText } from "@/components/site-preferences";

export function generateStaticParams() { return articles.map((article) => ({ slug: article.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return article ? { title: article.title, description: `${article.category} — Journal de Jérémie Boyoma.` } : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  return <article className="container-wide min-h-screen max-w-4xl pb-24 pt-40">
    <Link href="/blog" className="eyebrow"><LocalizedText french="← Retour au journal" /></Link><p className="eyebrow mt-16"><LocalizedText french={article.category} /> · {article.date}</p><h1 className="display mt-5 text-5xl md:text-7xl"><LocalizedText french={article.title} /></h1>
    <div className="mt-12 border-t border-white/10 pt-8 text-base leading-8 text-white/65"><p><LocalizedText french="Chaque projet commence par une question. Avant les formes, les couleurs ou les lignes de code, il y a l’envie de comprendre ce qui rend une marque profondément elle-même." /></p><p className="mt-6"><LocalizedText french="Le travail de création consiste souvent à enlever le superflu pour révéler ce qui compte. C’est dans cet espace, entre intention et expression, que naissent les expériences mémorables." /></p></div>
  </article>;
}
