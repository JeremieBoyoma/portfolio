const maxImageBytes = 900 * 1024;

export async function compressImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choisissez une image JPG, PNG ou WebP.");
  }
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  while (scale >= 0.2) {
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      throw new Error("Impossible de traiter cette image dans le navigateur.");
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.86, 0.75, 0.64, 0.53]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (blob && blob.size <= maxImageBytes && blob.type === "image/webp") {
        bitmap.close();
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Lecture de l’image impossible."));
          reader.onerror = () => reject(new Error("Lecture de l’image impossible."));
          reader.readAsDataURL(blob);
        });
      }
    }
    scale *= 0.8;
  }
  bitmap.close();
  throw new Error("L’image reste trop volumineuse après compression.");
}
