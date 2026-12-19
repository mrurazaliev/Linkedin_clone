const MAX_SIDE = 1600;

export function shrinkImage(file: File, maxSide = MAX_SIDE): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read this file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("This file is not a picture"));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error("This file is too big. Choose one under 2 MB"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read this file"));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function openDataUrl(url: string) {
  const blob = await (await fetch(url)).blob();
  window.open(URL.createObjectURL(blob), "_blank", "noopener");
}

export function dataUrlSize(url: string) {
  const bytes = Math.round(((url.length - url.indexOf(",") - 1) * 3) / 4);
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
