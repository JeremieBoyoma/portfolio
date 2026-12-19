import { HomePageClient } from "@/components/home-page";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const domains = await prisma.portfolioDomain.findMany({
    where: { visible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, coverImage: true },
  });

  return <HomePageClient domains={domains} />;
}
