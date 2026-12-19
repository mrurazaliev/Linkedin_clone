// pictures from the computer, sent to the API as data:image/jpeg;base64 (posts and chat photos)

// a phone photo can be 5+ MB; we draw it again at most 1600 px wide as a JPEG, so it fits in a post or a message (well under 2 MB)
const MAX_SIDE = 1600;

// maxSide: smaller for a profile photo (it is never shown big)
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
