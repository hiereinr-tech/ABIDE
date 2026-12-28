import fs from 'fs';
import zlib from 'zlib';

function createPng(width, height, r, g, b) {
  // Simple uncompressed or deflate PNG generator
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // bit depth 8
  ihdr.writeUInt8(6, 9); // color type 6: RGBA
  ihdr.writeUInt8(0, 10); // compression
  ihdr.writeUInt8(0, 11); // filter
  ihdr.writeUInt8(0, 12); // interlace

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crc = crc32(Buffer.concat([typeBuf, data]));
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  // Raw image data: scanlines with filter byte 0
  const rowLength = width * 4 + 1;
  const rawData = Buffer.alloc(rowLength * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * rowLength;
    rawData[rowStart] = 0; // Filter 0

    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 4;
      // Gradient / Sanctuary theme colors
      const factorY = y / height;
      const factorX = x / width;

      // Distance from center
      const dx = (x - width / 2) / (width / 2);
      const dy = (y - height / 2) / (height / 2);
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Deep navy background: (15, 23, 42) to (30, 27, 75)
      let pr = Math.round(15 + factorY * 25);
      let pg = Math.round(23 + factorY * 20);
      let pb = Math.round(42 + factorY * 60);

      // Central cross (stylized)
      const cx = width / 2;
      const cy = height / 2;
      const verticalBar = Math.abs(x - cx) < width * 0.045 && y > height * 0.22 && y < height * 0.75;
      const horizontalBar = Math.abs(y - (height * 0.38)) < height * 0.045 && x > width * 0.28 && x < width * 0.72;

      if (verticalBar || horizontalBar) {
        // Gold cross
        pr = 250;
        pg = 204;
        pb = 21;
      } else if (dist < 0.65) {
        // Soft aura glow
        const glow = (1 - dist / 0.65) * 0.35;
        pr = Math.min(255, Math.round(pr + 99 * glow));
        pg = Math.min(255, Math.round(pg + 102 * glow));
        pb = Math.min(255, Math.round(pb + 241 * glow));
      }

      rawData[px] = pr;
      rawData[px + 1] = pg;
      rawData[px + 2] = pb;
      rawData[px + 3] = 255;
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Simple CRC32 implementation
function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    let byte = buf[i];
    for (let j = 0; j < 8; j++) {
      const bit = (crc ^ byte) & 1;
      crc = (crc >>> 1);
      if (bit) crc = crc ^ 0xEDB88320;
      byte >>>= 1;
    }
  }
  return (crc ^ (-1)) >>> 0;
}

// Generate icons
fs.writeFileSync('public/pwa-192x192.png', createPng(192, 192));
fs.writeFileSync('public/pwa-512x512.png', createPng(512, 512));
fs.writeFileSync('public/pwa-maskable-512x512.png', createPng(512, 512));
fs.writeFileSync('public/apple-touch-icon.png', createPng(180, 180));
console.log('PWA PNG icons created successfully in /public!');
