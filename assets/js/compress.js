/* StylePoint - high-quality client-side media optimisation */
(function () {
  const MAX_DIMENSION = 2560;
  const QUALITY = 0.92;
  const MIN_BYTES = 220 * 1024;

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image-decode-failed')); };
      img.src = url;
    });
  }

  function toBlob(canvas, type, quality) {
    return new Promise((resolve) => {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => resolve(blob), type, quality);
      } else {
        resolve(null);
      }
    });
  }

  function rename(file, ext) {
    const base = String(file.name || 'image').replace(/\.[^.]+$/, '') || 'image';
    return base + ext;
  }

  async function image(file, options) {
    const opts = options || {};
    if (!file || !file.size) return file;
    if (!file.type || file.type.indexOf('image/') !== 0) return file;
    if (/^image\/(gif|svg\+xml)$/i.test(file.type)) return file;
    if (file.size < (opts.minBytes || MIN_BYTES)) return file;

    let source = null;
    try {
      if (window.createImageBitmap) {
        try {
          source = await createImageBitmap(file);
        } catch (e) {
          source = await loadImage(file);
        }
      } else {
        source = await loadImage(file);
      }
    } catch (e) {
      return file;
    }

    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    if (!width || !height) {
      if (source.close) source.close();
      return file;
    }

    const maxDim = opts.maxDimension || MAX_DIMENSION;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      if (source.close) source.close();
      return file;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    try {
      ctx.drawImage(source, 0, 0, targetW, targetH);
    } catch (e) {
      if (source.close) source.close();
      return file;
    }
    if (source.close) source.close();

    let blob = null;
    try {
      blob = await toBlob(canvas, 'image/webp', opts.quality || QUALITY);
      if (!blob) blob = await toBlob(canvas, 'image/jpeg', Math.max(opts.quality || QUALITY, 0.9));
    } catch (e) {
      blob = null;
    }
    if (!blob || blob.size >= file.size * 0.97) return file;

    const type = blob.type || 'image/jpeg';
    const ext = type === 'image/png' ? '.png' : type === 'image/webp' ? '.webp' : '.jpg';
    return new File([blob], rename(file, ext), {
      type,
      lastModified: Date.now()
    });
  }

  window.COMPRESS = {
    image,
    MAX_DIMENSION,
    QUALITY
  };
})();
