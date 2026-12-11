// Embedded PDF typeface.
//
// The exports used to name a system font stack, so Chromium embedded whatever
// the build machine had installed: the same PDFs measured ~1.26 MB on CI and
// ~2.5 MB elsewhere, and the deploy size budget passed or failed by machine
// (2026-11-27 audit, M4). Inter plus Noto Sans Math for the arrows and stars
// Inter's web subsets lack (both OFL-1.1, pinned through @fontsource in the
// lockfile) are inlined as data URLs, so every machine renders and subsets the
// same glyphs. The fallback's unicode-range is dropped: its latin file holds
// symbols (→ ★) that the published range does not declare. Sora (OFL-1.1, also
// pinned through @fontsource) matches the site's headings.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FONT_SOURCES = [
  { packageName: 'inter', stylesheets: ['400.css', '600.css', '700.css'] },
  { packageName: 'noto-sans-math', stylesheets: ['latin-400.css'], anyCodepoint: true },
  // Sora is the site's display face (--ff-font-ui); the PDFs use it for titles,
  // headings and figures only (one weight), so Chromium subsets just those glyphs.
  { packageName: 'sora', stylesheets: ['latin-700.css'] },
];

export const PDF_FONT_STACK = "'Inter', 'Noto Sans Math', sans-serif";
export const PDF_DISPLAY_STACK = "'Sora', 'Inter', 'Noto Sans Math', sans-serif";

function inlineStylesheet(packageDir, stylesheet, anyCodepoint) {
  const css = fs
    .readFileSync(path.join(packageDir, stylesheet), 'utf8')
    .replace(
      /src:\s*url\(\.\/files\/([^)]+\.woff2)\)\s*format\('woff2'\)(?:,\s*url\([^)]+\)\s*format\('woff'\))?/g,
      (_, file) => {
        const data = fs.readFileSync(path.join(packageDir, 'files', file)).toString('base64');
        return `src: url(data:font/woff2;base64,${data}) format('woff2')`;
      }
    );
  return anyCodepoint ? css.replace(/\s*unicode-range:[^;]+;/g, '') : css;
}

let cachedCss = null;

export function pdfFontFaceCss() {
  if (cachedCss) return cachedCss;
  cachedCss = FONT_SOURCES.flatMap(({ packageName, stylesheets, anyCodepoint = false }) => {
    const packageDir = path.join(REPO_ROOT, 'node_modules', '@fontsource', packageName);
    if (!fs.existsSync(packageDir)) {
      throw new Error(`Missing @fontsource/${packageName}. Run npm ci before building PDFs.`);
    }
    return stylesheets.map((stylesheet) => inlineStylesheet(packageDir, stylesheet, anyCodepoint));
  })
    .join('\n')
    .replace(/font-display:\s*swap;/g, 'font-display: block;');
  if (/url\(\.\//.test(cachedCss)) {
    throw new Error('Unexpected @fontsource stylesheet format; PDF fonts were not inlined.');
  }
  return cachedCss;
}
