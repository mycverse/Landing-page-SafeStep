"use strict";
// Local image pyramid: draw the visible area, never rerasterize the full SVG.
window.SafeStepRaster = (() => {
  const canvas = document.querySelector("#mapRaster"),
    ctx = canvas.getContext("2d", { alpha: false });
  const cache = new Map();
  let camera = null,
    frame = 0,
    clock = 0,
    visible = [];
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
  }
  function tile(level, x, y) {
    const key = `${level}-${x}-${y}`;
    let entry = cache.get(key);
    if (!entry) {
      const image = new Image();
      entry = { image, loaded: false, used: ++clock };
      entry.promise = new Promise((resolve) => {
        image.onload = () => {
          entry.loaded = true;
          resolve();
          schedule();
        };
        image.onerror = () => {
          resolve();
          schedule();
        };
      });
      cache.set(key, entry);
      image.src = `${OSM_RASTER.path}/${key}.webp`;
    }
    entry.used = ++clock;
    return entry;
  }
  const preview = new Image();
  preview.onload = schedule;
  preview.src = OSM_RASTER.path + "/preview.webp";
  function paint() {
    if (!camera) return;
    const { width, height, s, panX, panY } = camera,
      dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(width * dpr),
      h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#f1f0e9";
    ctx.fillRect(0, 0, width, height);
    const left = width / 2 + panX + (OSM_RASTER.left - 500) * s,
      top = height / 2 + panY + (OSM_RASTER.top - 400) * s;
    if (preview.complete && preview.naturalWidth)
      ctx.drawImage(
        preview,
        left,
        top,
        OSM_RASTER.width * s,
        OSM_RASTER.height * s,
      );
    let level = OSM_RASTER.levels.findIndex(
      (l) => l.width / OSM_RASTER.width >= s * dpr * 0.9,
    );
    if (level < 0) level = OSM_RASTER.levels.length - 1;
    const meta = OSM_RASTER.levels[level],
      k = meta.width / OSM_RASTER.width,
      size = OSM_RASTER.tileSize;
    const x1 = Math.max(0, Math.floor(((-left / s) * k) / size)),
      x2 = Math.min(
        meta.columns - 1,
        Math.floor((((width - left) / s) * k) / size),
      );
    const y1 = Math.max(0, Math.floor(((-top / s) * k) / size)),
      y2 = Math.min(
        meta.rows - 1,
        Math.floor((((height - top) / s) * k) / size),
      );
    visible = [];
    const active = new Set();
    for (let y = y1; y <= y2; y++)
      for (let x = x1; x <= x2; x++) {
        const entry = tile(level, x, y);
        active.add(`${level}-${x}-${y}`);
        visible.push(entry.promise);
        if (entry.loaded)
          ctx.drawImage(
            entry.image,
            left + ((x * size) / k) * s,
            top + ((y * size) / k) * s,
            (entry.image.naturalWidth / k) * s + 0.1,
            (entry.image.naturalHeight / k) * s + 0.1,
          );
      }
    if (cache.size > 32)
      for (const [key] of [...cache]
        .filter(([key]) => !active.has(key))
        .sort((a, b) => a[1].used - b[1].used)) {
        cache.delete(key);
        if (cache.size <= 32) break;
      }
  }
  return {
    draw(next) {
      camera = next;
      paint();
    },
    async ready() {
      await new Promise(requestAnimationFrame);
      await Promise.all(visible);
      await new Promise(requestAnimationFrame);
    },
    get cachedTiles() {
      return cache.size;
    },
  };
})();
