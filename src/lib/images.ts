const MAX_EDGE = 1200;
const JPEG_QUALITY = 0.74;

export function readProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('Envie um arquivo de imagem.'));
  }
  if (file.size > 8 * 1024 * 1024) {
    return Promise.reject(new Error('Cada foto deve ter no máximo 8 MB.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const original = reader.result;
      if (typeof original !== 'string') {
        reject(new Error('Não foi possível ler a imagem.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(original);
          return;
        }
        ctx.fillStyle = '#FAFAFA';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
      };
      img.onerror = () => reject(new Error('Não foi possível processar a imagem.'));
      img.src = original;
    };
    reader.readAsDataURL(file);
  });
}
