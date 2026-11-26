// Builds the shared pages of this info website from site.config.json:
// index.html (list of apps), impressum.html, app-ads.txt, one index.html per app folder
// and the redirects. Each app's own privacy.html comes from the app's project.
// Run: node build.mjs   (no installation needed, only Node.js)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = import.meta.dirname;
const config = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));

const escape = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `body { margin: 0 auto; max-width: 42rem; padding: 2rem 1.25rem 4rem; background: #070b12;
        color: #e6ebf2; font: 1rem/1.6 system-ui, sans-serif; }
      h1 { font-size: 1.5rem; } h2 { margin-top: 2.5rem; font-size: 1.25rem; } a { color: #6fd3e0; }
      li { margin: 0.4rem 0; }`;

function page({ title, body, base = '', head = '' }) {
  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="${base}favicon.svg" type="image/svg+xml" />
    <title>${escape(title)}</title>${head}
    <style>
      ${STYLE}
    </style>
  </head>
  <body>
${body}
  </body>
</html>
`;
}

function fail(message) {
  console.error(`Fehler: ${message}`);
  process.exit(1);
}

// --- Check the settings -------------------------------------------------------------
const { site, provider, adsTxt = [], apps = [], redirects = {} } = config;
if (!provider?.name || !provider?.address?.length || !provider?.email) {
  fail('In site.config.json fehlen Name, Adresse oder E-Mail unter "provider".');
}
const ids = new Set();
for (const app of apps) {
  if (!/^[a-z0-9-]+$/.test(app.id ?? '')) fail(`Ungültige App-ID "${app.id}" (nur a–z, 0–9, -).`);
  if (ids.has(app.id)) fail(`App-ID "${app.id}" kommt doppelt vor.`);
  ids.add(app.id);
  if (!existsSync(join(root, app.id, 'privacy.html'))) {
    fail(`Für "${app.id}" fehlt ${app.id}/privacy.html (kommt aus dem Projekt der App).`);
  }
}

// --- Start page: all apps -----------------------------------------------------------
const appList = apps
  .map(
    (app) => `      <li><a href="${app.id}/">${escape(app.name)}</a><br />
        ${escape(app.description.de)}</li>`,
  )
  .join('\n');
writeFileSync(
  join(root, 'index.html'),
  page({
    title: site.title,
    body: `    <h1>${escape(site.title)}</h1>
    <ul>
${appList}
    </ul>
    <p><a href="impressum.html">Impressum / Legal notice</a></p>`,
  }),
);

// --- One page per app ---------------------------------------------------------------
for (const app of apps) {
  const links = (app.links ?? [])
    .map((link) => `      <li><a href="${escape(link.url)}">${escape(link.label)}</a></li>`)
    .join('\n');
  mkdirSync(join(root, app.id), { recursive: true });
  writeFileSync(
    join(root, app.id, 'index.html'),
    page({
      title: app.name,
      base: '../',
      body: `    <h1>${escape(app.name)}</h1>
    <p>${escape(app.description.de)}</p>
    <p lang="en">${escape(app.description.en)}</p>
    <ul>
${links}
      <li><a href="privacy.html">Datenschutzerklärung / Privacy policy</a></li>
      <li><a href="../impressum.html">Impressum / Legal notice</a></li>
    </ul>
    <p><a href="../">Alle Apps / All apps</a></p>`,
    }),
  );
}

// --- Legal notice (the same provider for all apps) -----------------------------------
const lines = [provider.name, ...provider.address].map(escape).join('<br />\n      ');
writeFileSync(
  join(root, 'impressum.html'),
  page({
    title: `Impressum / Legal notice – ${site.title}`,
    body: `    <h1>${escape(site.title)}</h1>
    <h2>Impressum</h2>
    <p>Angaben gemäß § 5 DDG</p>
    <p translate="no">
      ${lines}
    </p>
    <p>E-Mail: <a href="mailto:${escape(provider.email)}">${escape(provider.email)}</a></p>
    <h2 lang="en">Legal notice</h2>
    <p lang="en">Information under § 5 DDG (German Digital Services Act): see above.</p>
    <p><a href="./">Zur Startseite / Home</a></p>`,
  }),
);

// --- app-ads.txt: one line per ad network account, shared by all apps ---------------
writeFileSync(join(root, 'app-ads.txt'), [...new Set(adsTxt)].join('\n') + (adsTxt.length ? '\n' : ''));

// --- Old addresses keep working --------------------------------------------------------
for (const [from, to] of Object.entries(redirects)) {
  const depth = from.split('/').length - 1;
  const target = '../'.repeat(depth) + to;
  writeFileSync(
    join(root, from),
    page({
      title: 'Weitergeleitet / Redirect',
      base: '../'.repeat(depth),
      head: `
    <meta http-equiv="refresh" content="0; url=${escape(target)}" />
    <link rel="canonical" href="${escape(target)}" />`,
      body: `    <p>Diese Seite ist umgezogen: <a href="${escape(target)}">${escape(to)}</a></p>
    <p lang="en">This page has moved: <a href="${escape(target)}">${escape(to)}</a></p>`,
    }),
  );
}

console.log(`Fertig: ${apps.length} App(s), ${Object.keys(redirects).length} Weiterleitung(en).`);
