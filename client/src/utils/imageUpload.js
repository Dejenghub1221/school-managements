/**
 * Validates, resizes, and compresses an image File into a JPEG data URL.
 */
export function processImageFile(file, { maxDim = 600, maxBytes = 10 * 1024 * 1024, quality = 0.88 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      return reject(new Error('Selected file must be an image (JPEG, PNG, WebP).'));
    }
    if (file.size > maxBytes) {
      return reject(new Error(`File size exceeds ${Math.round(maxBytes / (1024 * 1024))}MB limit.`));
    }

    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Failed to parse image file.'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}
