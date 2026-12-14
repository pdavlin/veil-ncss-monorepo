// Favicon set generated at build time from one source image.
//
// Drop the source at src/assets/favicon/source.svg (preferred) or
// src/assets/favicon/source.png (square, 512x512 or larger). The build then
// writes into _site:
//   /favicon.ico                         32x32 (PNG inside an ICO container)
//   /assets/favicon/favicon-32.png       32x32
//   /assets/favicon/apple-touch-icon.png 180x180, white background
//   /assets/favicon/icon-192.png         192x192
//   /assets/favicon/icon-512.png         512x512
//   /assets/favicon/icon.svg             copy of an SVG source
//   /site.webmanifest
// Without a source nothing is written and base.njk emits no icon tags.

import { existsSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_NAMES = ['source.svg', 'source.png'];

/** Absolute path of the favicon source image, or undefined if none is present. */
export function findFaviconSource(siteRoot) {
  const dir = path.join(siteRoot, 'src/assets/favicon');
  return SOURCE_NAMES.map((name) => path.join(dir, name)).find((p) => existsSync(p));
}

// ICO file holding one PNG image (supported by every current browser).
function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // palette colors
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8); // image size
  entry.writeUInt32LE(header.length + entry.length, 12); // image offset
  return Buffer.concat([header, entry, png]);
}

function squarePng(source, size, background) {
  const image = sharp(source, { density: 384 }).resize(size, size, {
    fit: 'contain',
    background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
  });
  return (background ? image.flatten({ background }) : image).png().toBuffer();
}

/**
 * Write the favicon set into outputDir. Returns the list of written paths,
 * or an empty list when there is no source.
 * @param {{ siteRoot: string, outputDir: string, site: { name: string, shortName?: string }, themeColor: string, backgroundColor: string }} opts
 */
export async function generateFavicons({ siteRoot, outputDir, site, themeColor, backgroundColor }) {
  const source = findFaviconSource(siteRoot);
  if (!source) return [];

  const iconDir = path.join(outputDir, 'assets/favicon');
  await mkdir(iconDir, { recursive: true });

  const white = { r: 255, g: 255, b: 255, alpha: 1 };
  const [png32, apple, png192, png512] = await Promise.all([
    squarePng(source, 32),
    squarePng(source, 180, white),
    squarePng(source, 192),
    squarePng(source, 512),
  ]);

  const files = {
    [path.join(outputDir, 'favicon.ico')]: pngToIco(png32, 32),
    [path.join(iconDir, 'favicon-32.png')]: png32,
    [path.join(iconDir, 'apple-touch-icon.png')]: apple,
    [path.join(iconDir, 'icon-192.png')]: png192,
    [path.join(iconDir, 'icon-512.png')]: png512,
    [path.join(outputDir, 'site.webmanifest')]: `${JSON.stringify(
      {
        name: site.name,
        short_name: site.shortName ?? site.name,
        icons: [
          { src: '/assets/favicon/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/assets/favicon/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        theme_color: themeColor,
        background_color: backgroundColor,
        display: 'browser',
      },
      null,
      2,
    )}\n`,
  };
  await Promise.all(Object.entries(files).map(([file, data]) => writeFile(file, data)));

  const written = Object.keys(files);
  if (source.endsWith('.svg')) {
    const svgOut = path.join(iconDir, 'icon.svg');
    await copyFile(source, svgOut);
    written.push(svgOut);
  }
  return written;
}
