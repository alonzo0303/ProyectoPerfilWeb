// Copia la tipografía y genera el fragmento con los iconos SVG que usa la página, conservando la licencia.
// Para añadir un icono: agrégalo aquí, ejecuta npm run build y úsalo con <use href="#i-nombre">.
const fs = require('node:fs');
const path = require('node:path');
const iconos = [
    'brands/instagram',
    'brands/tiktok',
    'brands/whatsapp',
    'solid/arrow-right',
    'solid/bars',
    'solid/check',
    'solid/envelope',
    'solid/magnifying-glass-plus',
    'solid/plus',
    'solid/xmark',
];
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'node_modules/@fortawesome/fontawesome-free');
const licencia = path.join(root, 'src/main/resources/static/vendor/fontawesome');
const symbols = iconos.map(icono => {
    const svg = fs.readFileSync(path.join(source, 'svgs', `${icono}.svg`), 'utf8');
    const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
    const paths = svg.match(/<path[^>]*>/g).map(p => p.replace(/\/?>$/, '/>')).join('');
    return `    <symbol id="i-${path.basename(icono)}" viewBox="${viewBox}">${paths}</symbol>`;
}).join('\n');
const destino = path.join(root, 'src/main/resources/templates/fragments');
fs.mkdirSync(destino, {recursive: true});
fs.mkdirSync(licencia, {recursive: true});
fs.writeFileSync(path.join(destino, 'iconos.html'), `<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<body>
<!--/* Generado por scripts/copy-vendor.cjs. No editar a mano. */-->
<svg th:fragment="iconos" hidden aria-hidden="true">
    <!-- Font Awesome Free 6.4.0 by @fontawesome - https://fontawesome.com - Iconos: CC BY 4.0 -->
${symbols}
</svg>
</body>
</html>
`);
fs.copyFileSync(path.join(source, 'LICENSE.txt'), path.join(licencia, 'LICENSE.txt'));
const fuente = path.join(root, 'node_modules/@fontsource-variable/schibsted-grotesk');
const fuentes = path.join(root, 'src/main/resources/static/fuentes');
fs.mkdirSync(fuentes, {recursive: true});
fs.copyFileSync(path.join(fuente, 'files/schibsted-grotesk-latin-wght-normal.woff2'), path.join(fuentes, 'schibsted-grotesk.woff2'));
fs.copyFileSync(path.join(fuente, 'LICENSE'), path.join(fuentes, 'LICENSE.txt'));
