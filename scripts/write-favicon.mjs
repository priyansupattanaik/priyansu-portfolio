import fs from "node:fs";

const size = 16;
const xor = Buffer.alloc(size * size * 4);
for (let row = 0; row < size; row += 1) {
  for (let col = 0; col < size; col += 1) {
    const y = size - 1 - row;
    const i = (row * size + col) * 4;
    const stem = col >= 3 && col <= 6 && y >= 2 && y <= 14;
    const bowl = Math.hypot(col - 10, y - 10) <= 4 && Math.hypot(col - 10, y - 10) >= 2 && y >= 7;
    const on = stem || bowl;
    xor[i] = on ? 255 : 0xff;
    xor[i + 1] = on ? 255 : 0x4b;
    xor[i + 2] = on ? 255 : 0x2f;
    xor[i + 3] = 255;
  }
}
const dib = Buffer.alloc(40);
dib.writeUInt32LE(40, 0);
dib.writeInt32LE(size, 4);
dib.writeInt32LE(size * 2, 8);
dib.writeUInt16LE(1, 12);
dib.writeUInt16LE(32, 14);
const and = Buffer.alloc(size * 4);
const image = Buffer.concat([dib, xor, and]);
const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry[0] = size;
entry[1] = size;
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(image.length, 8);
entry.writeUInt32LE(22, 12);
fs.writeFileSync("src/app/favicon.ico", Buffer.concat([header, entry, image]));
