import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const defaultContactContent = {
  titleLine1: "Une idée",
  titleLine2: "en tête ?",
  intro: "Racontez-moi où vous voulez aller. Je reviens vers vous sous deux jours ouvrés pour en parler.",
  email: "hello@jeremieboyoma.com",
  phone: "",
  whatsapp: "",
  city: "Paris, France",
};

export const contactContentSchema = z.object({
  titleLine1: z.string().trim().max(80),
  titleLine2: z.string().trim().max(80),
  intro: z.string().trim().max(500),
  email: z.string().trim().max(254).refine((value) => value === "" || z.string().email().safeParse(value).success, "Adresse email invalide."),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  city: z.string().trim().max(120),
});

export type ContactContent = z.infer<typeof contactContentSchema>;

export async function getContactContent(): Promise<ContactContent> {
  const setting = await prisma.settings.findUnique({ where: { key: "contact-content" } });
  if (!setting) return defaultContactContent;
  const parsed = contactContentSchema.safeParse(setting.value);
  if (!parsed.success) throw new Error("Stored contact content is invalid.");
  return parsed.data;
}
