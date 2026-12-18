const requestSafeSize = 4_000_000;
const maxSourceSize = 5 * 1024 * 1024;

async function preparePhoto(file: File) {
  if (!file.size || file.size > maxSourceSize) {
    throw new Error("Elige una fotografía de hasta 5 MB.");
  }
  if (file.size <= requestSafeSize) return file;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error("Elige una fotografía JPG, PNG o WebP.");
  }
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la imagen. Prueba con otra fotografía.");
  });
  try {
    if (image.width * image.height > 25_000_000) throw new Error("Máximo 25 megapíxeles.");
    const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (context) {
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const output = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.82),
      );
      if (output && output.size <= requestSafeSize) {
        return new File([output], file.name, { type: output.type });
      }
    }
    throw new Error("La fotografía es demasiado grande. Prueba con una versión más pequeña.");
  } finally {
    image.close();
  }
}

export async function uploadPhoto(requestId: string, file: File) {
  const form = new FormData();
  form.set("requestId", requestId);
  form.set("file", await preparePhoto(file));
  const response = await fetch("/api/attachments", { method: "POST", body: form });
  if (response.ok) return;
  const failure = await response.json().catch(() => null);
  throw new Error(
    typeof failure?.error === "string" ? failure.error : "No se pudo subir la fotografía.",
  );
}
