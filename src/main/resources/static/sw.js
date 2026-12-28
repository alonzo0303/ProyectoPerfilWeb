// Muestra sin-conexion.html cuando la web no responde. No guarda ninguna otra página.
// Si cambias uno de estos archivos, sube el número de versión.
const GUARDADO = 'alsha-aviso-1';
const AVISO = '/sin-conexion.html';
const ARCHIVOS = [AVISO, '/css/aviso.css', '/fuentes/schibsted-grotesk.woff2', '/favicon.ico'];
const CAIDA = [502, 503, 504];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(GUARDADO);
        await cache.addAll(ARCHIVOS.map(ruta => new Request(ruta, {cache: 'reload'})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        for (const nombre of await caches.keys()) {
            if (nombre.startsWith('alsha-aviso-') && nombre !== GUARDADO) await caches.delete(nombre);
        }
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const {request} = event;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== location.origin) return;
    const aviso = () => caches.match(AVISO);
    if (request.mode === 'navigate') {
        event.respondWith(fetch(request).then(
            async respuesta => CAIDA.includes(respuesta.status) ? await aviso() || respuesta : respuesta,
            async () => await aviso() || Response.error()));
        return;
    }
    // El servidor añade una huella al nombre; la copia guardada no la lleva.
    const ruta = url.pathname.replace(/-[0-9a-f]{32}(?=\.\w+$)/, '');
    if (!ARCHIVOS.includes(ruta)) return;
    event.respondWith(fetch(request).catch(async () => await caches.match(ruta) || Response.error()));
});
