// Generates public/og.png — the social card — from code, using the same engine
// as workers-og (Satori HTML/element-tree -> SVG, resvg SVG -> PNG), but at
// author time in Node so the output is committed as a static asset: no
// per-request edge cost, no WASM in the deployed artifact, and it can be
// eyeballed here. Regenerate after a copy/design tweak:  pnpm gen:og
//
// satori + @resvg/resvg-js are devDependencies, used only by this generator.
// They are never imported by the app, so they add nothing to the client bundle;
// the deployed artifact is just public/og.png.
//
// Element objects (via the `h` helper) are used instead of an HTML string so
// Satori's flexbox layout is deterministic (HTML-string parsing mis-handles
// mixed text/element flex children).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SIGN_SIZE, SIGNS } from '../src/lib/signs.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../public/og.png');

// Satori's font parser can't read variable fonts (fvar) or woff2, so we pull
// STATIC per-weight TTFs. Google Fonts serves plain .ttf (not woff2) when asked
// with an old User-Agent — the standard Satori font-sourcing trick.
const GF_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500';
const OLD_UA = 'Mozilla/4.0';

/** Fetch the Google Fonts CSS and return one {name, weight, url} per @font-face. */
async function resolveGoogleFonts() {
  const res = await fetch(GF_CSS, { headers: { 'User-Agent': OLD_UA } });
  if (!res.ok) throw new Error(`google fonts css -> ${res.status}`);
  const css = await res.text();
  const faces = [];
  for (const block of css.split('@font-face').slice(1)) {
    const name = block.match(/font-family:\s*'([^']+)'/)?.[1];
    const weight = Number(block.match(/font-weight:\s*(\d+)/)?.[1]);
    const url = block.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (name && weight && url) faces.push({ name, weight, url });
  }
  if (faces.length < 2) throw new Error(`expected 2 font faces, got ${faces.length}`);
  return Promise.all(
    faces.map(async (f) => ({
      name: f.name,
      weight: f.weight,
      style: 'normal',
      data: new Uint8Array(await (await fetch(f.url)).arrayBuffer()),
    })),
  );
}

const C = { ground: '#ffffff', ink: '#111111', muted: '#707070', off: '#e4e4e4' };

/** Terse hyperscript for Satori's element-object input. */
const h = (type, style, children) => ({ type, props: { style, children } });

/** The "hi" from the top of the page. */
const CELL = 17;
const dots = h(
  'div',
  { display: 'flex', flexWrap: 'wrap', width: CELL * SIGN_SIZE },
  SIGNS.hi.map((on) => {
    const size = on ? CELL * 0.88 : CELL * 0.34;
    return h(
      'div',
      {
        display: 'flex',
        width: CELL,
        height: CELL,
        alignItems: 'center',
        justifyContent: 'center',
      },
      [
        h('div', {
          width: size,
          height: size,
          borderRadius: 99,
          backgroundColor: on ? C.ink : C.off,
        }),
      ],
    );
  }),
);

async function main() {
  const fonts = await resolveGoogleFonts();
  const tree = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: '100%',
      height: '100%',
      padding: '72px 88px',
      backgroundColor: C.ground,
      fontFamily: 'Inter',
      fontSize: 44,
      fontWeight: 500,
      lineHeight: 1.4,
      color: C.ink,
    },
    [
      dots,
      h('div', { display: 'flex', flexDirection: 'column' }, [
        h('div', { display: 'flex' }, 'I’m Rahul Punia. I build AI agents'),
        h('div', { display: 'flex' }, 'and the systems behind them.'),
        h('div', { display: 'flex', marginTop: 18, fontSize: 30, color: C.muted }, 'rpunia.com'),
      ]),
    ],
  );

  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  writeFileSync(OUT, png);
  console.log(`wrote ${OUT} (${(png.length / 1024).toFixed(1)} KiB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
