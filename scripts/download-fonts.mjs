import fs from 'fs';
import path from 'path';

const targetDir = path.join(process.cwd(), 'public', 'fonts');
if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

async function downloadFonts() {
  const css = await (await fetch('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,350..450&family=IBM+Plex+Mono:wght@400;500&family=Inter+Tight:wght@400;500&display=swap', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
  })).text();

  const blocks = css.split('@font-face');
  let localCss = '';
  let count = 0;

  for (const block of blocks) {
    if (!block.trim()) continue;
    if (!block.includes('/* latin */')) continue;

    const familyMatch = block.match(/font-family:\s*['"]?([^'";]+)['"]?;/);
    const styleMatch = block.match(/font-style:\s*([^;]+);/);
    const weightMatch = block.match(/font-weight:\s*([^;]+);/);
    const urlMatch = block.match(/url\((https:\/\/fonts\.gstatic\.com\/[^\)]+\.woff2)\)/);

    if (familyMatch && urlMatch) {
      const family = familyMatch[1].trim();
      const style = styleMatch ? styleMatch[1].trim() : 'normal';
      const weight = weightMatch ? weightMatch[1].trim() : '400';
      const url = urlMatch[1];
      const cleanWeight = weight.replace(/\s+/g, '');
      const filename = `${family.replace(/\s+/g, '-').toLowerCase()}-${cleanWeight}.woff2`;

      console.log('Downloading', filename, 'from', url);
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      fs.writeFileSync(path.join(targetDir, filename), Buffer.from(buf));

      localCss += `@font-face {
  font-family: '${family}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url('/fonts/${filename}') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`;
      count++;
    }
  }

  fs.writeFileSync(path.join(targetDir, 'fonts.css'), localCss);
  console.log('Successfully saved', count, 'fonts and fonts.css');
}

downloadFonts().catch(console.error);
