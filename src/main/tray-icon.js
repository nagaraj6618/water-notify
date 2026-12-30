const { nativeImage } = require('electron');

// Builds a small filled-circle tray icon in-memory (no asset file needed).
// Colors are in the project's warm palette (see PROJECT.md "Art direction").
function createDotIcon({ size = 32, hex = '#D4846B' } = {}) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  const buffer = Buffer.alloc(size * size * 4);
  const center = (size - 1) / 2;
  const radius = size / 2 - 1;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const edge = dist - radius;
      // 1px antialiased edge so the dot doesn't look jagged at small sizes.
      const alpha = edge <= 0 ? 255 : edge >= 1 ? 0 : Math.round((1 - edge) * 255);

      const offset = (y * size + x) * 4;
      buffer[offset] = b; // BGRA byte order
      buffer[offset + 1] = g;
      buffer[offset + 2] = r;
      buffer[offset + 3] = alpha;
    }
  }

  return nativeImage.createFromBuffer(buffer, { width: size, height: size });
}

module.exports = { createDotIcon };
