import { z } from "zod";
import { imageDataUrlSchema } from "@/lib/content-validation";

export const defaultHomepageContent = {
  eyebrow: "Designer indépendant · Paris & partout",
  titleLine1: "Designer",
  titleLine2: "digital.",
  intro: "Je conçois des identités et des expériences digitales singulières pour les marques qui veulent laisser une empreinte.",
  heroImage: "",
  experienceYears: 7,
  deliveredProjects: 48,
  countries: 12,
};

export const homepageContentSchema = z.object({
  eyebrow: z.string().trim().min(1).max(120),
  titleLine1: z.string().trim().min(1).max(80),
  titleLine2: z.string().trim().min(1).max(80),
  intro: z.string().trim().min(1).max(500),
  heroImage: z.union([z.literal(""), imageDataUrlSchema]),
  experienceYears: z.number().int().min(0).max(80),
  deliveredProjects: z.number().int().min(0).max(100000),
  countries: z.number().int().min(0).max(250),
});

export type HomepageContent = z.infer<typeof homepageContentSchema>;
