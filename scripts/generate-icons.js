// Build platform-sized icons from the repository's original BWM emblem.
// Uses Node's built-in zlib; no image service or runtime dependency.
const fs = require('node:fs');
const path = require('node:path');
const { inflateSync, deflateSync } = require('node:zlib');
const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const paeth = (a, b, c) => {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
function decodeLogo(buffer) {
  if (!buffer.subarray(0, 8).equals(SIGNATURE)) throw new Error('Expected a PNG logo');
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20);
  const channels = buffer[25] === 2 ? 3 : buffer[25] === 6 ? 4 : 0;
  if (buffer[24] !== 8 || !channels || buffer[28] !== 0 || width !== height || width < 32 || width > 2048) {
    throw new Error('Expected a square, non-interlaced RGB/RGBA 8-bit PNG logo');
  }
  const chunks = [];
  for (let offset = 8; offset + 12 <= buffer.length;) {
    const length = buffer.readUInt32BE(offset);
    if (offset + length + 12 > buffer.length) throw new Error('Truncated PNG');
    if (buffer.toString('ascii', offset + 4, offset + 8) === 'IDAT') chunks.push(buffer.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const stride = width * channels;
  const data = inflateSync(Buffer.concat(chunks), { maxOutputLength: (stride + 1) * height });
  if (data.length !== (stride + 1) * height) throw new Error('Invalid PNG scanlines');
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = data[y * (stride + 1)];
    if (filter > 4) throw new Error('Invalid PNG filter');
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x;
      const a = x >= channels ? pixels[i - channels] : 0;
      const b = y ? pixels[i - stride] : 0;
      const c = y && x >= channels ? pixels[i - stride - channels] : 0;
      const predictor = [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter];
      pixels[i] = (data[y * (stride + 1) + x + 1] + predictor) & 255;
    }
  }
  return { width, height, channels, pixels };
}
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type, 'ascii'), payload = Buffer.concat([name, data]);
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length, 0);
  payload.copy(result, 4);
  result.writeUInt32BE(crc32(payload), data.length + 8);
  return result;
}
function encodeIcon(source, size, inset = 0) {
  const extent = size - 2 * inset, stride = size * 3 + 1;
  const scanlines = Buffer.alloc(stride * size, 255);
  // Composite onto white, retaining the exact existing teal emblem proportions.
  for (let y = 0; y < size; y++) {
    scanlines[y * stride] = 0;
    for (let x = inset; x < size - inset && y >= inset && y < size - inset; x++) {
      const sx = Math.max(0, Math.min(source.width - 1, (x - inset + .5) * source.width / extent - .5));
      const sy = Math.max(0, Math.min(source.height - 1, (y - inset + .5) * source.height / extent - .5));
      const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.min(x0 + 1, source.width - 1), y1 = Math.min(y0 + 1, source.height - 1);
      const dx = sx - x0, dy = sy - y0;
      const sample = (px, py, ch) => {
        const i = (py * source.width + px) * source.channels;
        const alpha = source.channels === 4 ? source.pixels[i + 3] / 255 : 1;
        return source.pixels[i + ch] * alpha + 255 * (1 - alpha);
      };
      for (let ch = 0; ch < 3; ch++) {
        const top = sample(x0, y0, ch) * (1 - dx) + sample(x1, y0, ch) * dx;
        const bottom = sample(x0, y1, ch) * (1 - dx) + sample(x1, y1, ch) * dx;
        scanlines[y * stride + 1 + x * 3 + ch] = Math.round(top * (1 - dy) + bottom * dy);
      }
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4);
  header[8] = 8; header[9] = 2;
  return Buffer.concat([SIGNATURE, chunk('IHDR', header), chunk('IDAT', deflateSync(scanlines, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function generateIcons(root = path.resolve(__dirname, '../dist')) {
  const folder = path.join(root, 'images/pwa');
  const source = decodeLogo(fs.readFileSync(path.join(folder, 'bwm-logo.png')));
  // Maskable art occupies 56% of the square, within the central 80% circle.
  const outputs = [['bwm-icon-192-v2.png', 192, 0], ['bwm-icon-512-v2.png', 512, 0],
    ['bwm-maskable-512-v2.png', 512, 113], ['bwm-apple-180-v2.png', 180, 0]];
  for (const [name, size, inset] of outputs) fs.writeFileSync(path.join(folder, name), encodeIcon(source, size, inset));
  return outputs.map(([name]) => name);
}
if (require.main === module) console.log('PWA icons: ' + generateIcons().join(', '));
module.exports = { decodeLogo, generateIcons };
