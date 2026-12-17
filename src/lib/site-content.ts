import { homepageContentSchema, defaultHomepageContent, type HomepageContent } from "@/lib/homepage-content";
import { prisma } from "@/lib/prisma";

export { homepageContentSchema, defaultHomepageContent };
export type { HomepageContent };

export async function getHomepageContent(): Promise<HomepageContent> {
  const setting = await prisma.settings.findUnique({ where: { key: "homepage-content" } });
  if (!setting) return defaultHomepageContent;
  const parsed = homepageContentSchema.safeParse(setting.value);
  if (!parsed.success) throw new Error("Stored homepage content is invalid.");
  return parsed.data;
}
