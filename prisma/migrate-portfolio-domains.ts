import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const projects = await prisma.galleryItem.findMany({
    where: { domainId: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, category: true, image: true, sortOrder: true },
  });
  const grouped = new Map<string, typeof projects>();
  for (const project of projects) {
    grouped.set(project.category, [...(grouped.get(project.category) ?? []), project]);
  }

  const lastDomain = await prisma.portfolioDomain.findFirst({
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  let created = 0;
  for (const [category, items] of grouped) {
    const name = category.trim() || "À classer";
    const domain = await prisma.$transaction(async (transaction) => {
      const newDomain = await transaction.portfolioDomain.create({
        data: {
          name,
          coverImage: items[0].image,
          sortOrder: (lastDomain?.sortOrder ?? -1) + created + 1,
        },
      });
      const assigned = await transaction.galleryItem.updateMany({
        where: { id: { in: items.map((item) => item.id) }, domainId: null },
        data: { domainId: newDomain.id },
      });
      if (assigned.count !== items.length) {
        throw new Error(`Could not assign every project to domain "${name}".`);
      }
      return newDomain;
    });
    created += 1;
    console.log(`Migrated ${items.length} project(s) to domain "${domain.name}".`);
  }

  const unassigned = await prisma.galleryItem.count({ where: { domainId: null } });
  if (unassigned) throw new Error(`${unassigned} project(s) still have no domain.`);
  console.log(`Portfolio domain migration complete: ${projects.length} project(s), ${created} new domain(s).`);
}

main()
  .catch((error: unknown) => {
    console.error("Portfolio domain migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
