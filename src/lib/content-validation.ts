import { z } from "zod";

export const imageDataUrlSchema = z.string().max(1_230_000).refine((value) => {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const encoded = match[2];
  const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
  return Math.floor(encoded.length * 3 / 4) - padding <= 900 * 1024;
}, "L’image doit être un JPG, PNG ou WebP de moins de 900 Ko.");
