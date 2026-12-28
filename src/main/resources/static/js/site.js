'use strict';

// Respeta la preferencia del sistema de reducir el movimiento.
const movimiento = 'matchMedia' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menú móvil: estado visible y accesible, cierre al navegar o pulsar Escape.
const toggle = document.getElementById('menu-toggle');
const menu = document.getElementById('menu-movil');
function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
});
menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
        closeMenu();
        toggle.focus();
    }
});

// La solicitud se prepara localmente; no hay envío, cuenta o cobro automático.
const form = document.getElementById('solicitud-form');
const service = document.getElementById('servicio');
const notice = document.getElementById('saas-aviso');
const status = document.getElementById('form-status');
function invalidateRequest() {
    status.textContent = '';
}
function updateService() {
    notice.hidden = service.value !== 'ALSHAFACTURAS SaaS';
    invalidateRequest();
}
service.addEventListener('change', updateService);
form.addEventListener('input', invalidateRequest);
form.addEventListener('change', invalidateRequest);
document.querySelectorAll('[data-servicio]').forEach(link => {
    link.addEventListener('click', () => {
        service.value = link.dataset.servicio;
        updateService();
    });
});
form.addEventListener('submit', event => {
    event.preventDefault();
    // required no rechaza espacios: normalizamos antes de validar.
    ['nombre', 'empresa', 'email', 'mensaje'].forEach(id => {
        const field = document.getElementById(id);
        field.value = field.value.trim();
    });
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const lines = [
        'Hola, Alsha Group. Quiero realizar una consulta.',
        `Servicio o producto: ${data.get('servicio')}`,
        `Nombre: ${data.get('nombre')}`,
    ];
    if (data.get('empresa')) lines.push(`Negocio: ${data.get('empresa')}`);
    if (data.get('email')) lines.push(`Correo: ${data.get('email')}`);
    lines.push(`Consulta: ${data.get('mensaje')}`);
    if (service.value === 'ALSHAFACTURAS SaaS') {
        lines.push('Entiendo que ALSHAFACTURAS está en desarrollo. Solicito información sobre disponibilidad y condiciones.');
    }
    const url = `https://wa.me/51932341719?text=${encodeURIComponent(lines.join('\n'))}`;
    // Se abre durante el clic del usuario; no hay paso intermedio de preparación.
    window.open(url, '_blank', 'noopener,noreferrer');
    status.textContent = 'Continúa en WhatsApp y pulsa Enviar para hacernos llegar tu consulta. Si no se abrió, revisa si tu navegador bloqueó la nueva pestaña.';
});
// Solo habilitar cuando todos los controladores se hayan registrado.
document.getElementById('solicitud-submit').disabled = false;
updateService();

// El enlace del formulario abre el aviso del pie antes de desplazarse hasta él.
document.querySelector('a[href="#privacidad"]').addEventListener('click', () => {
    document.getElementById('privacidad').open = true;
});

// El botón flotante se retira mientras el formulario está a la vista para no tapar sus campos.
const floating = document.getElementById('whatsapp-flotante');
if (floating && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        floating.classList.toggle('esta-oculto', entry.isIntersecting);
    }, {rootMargin: '0px 0px -25% 0px'}).observe(form);
}

// Pantallas de ALSHAFACTURAS: sin JavaScript se muestran todas, una debajo de otra.
document.querySelectorAll('[data-pantallas]').forEach(grupo => {
    const lista = grupo.querySelector('.pantallas__lista');
    const pestanas = [...lista.querySelectorAll('[data-pantalla]')];
    const paneles = pestanas.map(p => document.getElementById(p.dataset.pantalla));
    function elegir(indice, enfocar) {
        pestanas.forEach((pestana, i) => {
            pestana.setAttribute('aria-selected', String(i === indice));
            pestana.tabIndex = i === indice ? 0 : -1;
            paneles[i].hidden = i !== indice;
        });
        if (enfocar) pestanas[indice].focus();
    }
    lista.setAttribute('role', 'tablist');
    pestanas.forEach((pestana, i) => {
        pestana.setAttribute('role', 'tab');
        paneles[i].setAttribute('role', 'tabpanel');
        paneles[i].setAttribute('aria-labelledby', pestana.id);
        pestana.addEventListener('click', () => elegir(i, false));
        pestana.addEventListener('keydown', event => {
            const paso = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[event.key];
            if (!paso) return;
            event.preventDefault();
            elegir((i + paso + pestanas.length) % pestanas.length, true);
        });
    });
    grupo.classList.add('esta-activo');
    elegir(0, false);

    // Avance automático en pantallas grandes: se pausa al señalar y termina en cuanto alguien elige.
    const pausa = grupo.querySelector('[data-pausa]');
    if (!pausa || !movimiento || !('IntersectionObserver' in window) || !matchMedia('(min-width: 1000px)').matches) return;
    let detenido = false;
    const estado = {visible: false, senalado: false};
    const actualizar = () => {
        grupo.classList.toggle('esta-avanzando', !detenido);
        grupo.classList.toggle('esta-en-espera', !estado.visible || estado.senalado);
        pausa.textContent = detenido ? 'Reanudar recorrido' : 'Pausar recorrido';
    };
    const detener = valor => { detenido = valor; actualizar(); };
    pausa.hidden = false;
    pausa.addEventListener('click', () => detener(!detenido));
    lista.addEventListener('click', () => detener(true));
    lista.addEventListener('keydown', event => { if (event.key.startsWith('Arrow')) detener(true); });
    const vista = grupo.querySelector('.pantallas__vista');
    vista.addEventListener('pointerenter', () => { estado.senalado = true; actualizar(); });
    vista.addEventListener('pointerleave', () => { estado.senalado = false; actualizar(); });
    // La barra de progreso marca el ritmo: al completarse, pasa a la pantalla siguiente.
    lista.addEventListener('animationend', event => {
        if (event.animationName !== 'avance' || detenido) return;
        elegir((pestanas.findIndex(p => p.getAttribute('aria-selected') === 'true') + 1) % pestanas.length, false);
    });
    new IntersectionObserver(([entry]) => { estado.visible = entry.isIntersecting; actualizar(); }, {threshold: .5}).observe(vista);
    actualizar();
});

// El menú señala la sección que se está leyendo.
if ('IntersectionObserver' in window) {
    const enlaces = new Map([...document.querySelectorAll('.cabecera__nav a')].map(a => [a.hash.slice(1), a]));
    const seccionActual = new IntersectionObserver(entradas => entradas.forEach(({target, isIntersecting}) => {
        const enlace = enlaces.get(target.id);
        if (isIntersecting) enlace.setAttribute('aria-current', 'true');
        else enlace.removeAttribute('aria-current');
    }), {rootMargin: '-45% 0px -54% 0px'});
    enlaces.forEach((_, id) => seccionActual.observe(document.getElementById(id)));
}

// Titulares: cada letra entra por separado; el lector de pantalla recibe la frase completa.
function separar(elemento, porLetra) {
    const palabras = elemento.textContent.trim().split(/\s+/);
    if (elemento.matches('h2')) elemento.setAttribute('aria-label', palabras.join(' '));
    let i = 0;
    elemento.replaceChildren(...palabras.flatMap((texto, n) => {
        const palabra = document.createElement('span');
        palabra.className = 'palabra';
        if (porLetra) {
            for (const letra of texto) {
                const span = document.createElement('span');
                span.className = 'letra';
                span.style.setProperty('--i', i++);
                span.textContent = letra;
                palabra.append(span);
            }
        } else {
            palabra.style.setProperty('--i', n);
            palabra.textContent = texto;
        }
        return n ? [' ', palabra] : [palabra];
    }));
}
if (movimiento && 'IntersectionObserver' in window) {
    const alVer = new IntersectionObserver(entradas => entradas.forEach(({target, isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.add('se-ve');
        alVer.unobserve(target);
    }), {rootMargin: '0px 0px -12% 0px'});
    document.querySelectorAll('main h2').forEach(titulo => {
        separar(titulo, true);
        titulo.classList.add('con-letras');
        alVer.observe(titulo);
    });
    document.querySelectorAll('[data-frase]').forEach(p => separar(p, false));
    document.querySelectorAll('[data-letras]').forEach(p => separar(p, true));

    // Un solo botón detiene lo que se mueve sin parar: las piezas de la portada y la cinta.
    const pausa = document.querySelector('[data-pausa-bucles]');
    pausa.hidden = false;
    pausa.addEventListener('click', () => {
        const detenido = document.documentElement.classList.toggle('sin-bucles');
        pausa.textContent = detenido ? 'Reanudar' : 'Pausar';
    });
}

// Con ratón: las piezas siguen al puntero, el icono lo acompaña y las herramientas se arrastran.
if (movimiento && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const portada = document.querySelector('.portada');
    portada.addEventListener('pointermove', event => {
        portada.style.setProperty('--mx', (event.clientX / innerWidth - .5).toFixed(3));
        portada.style.setProperty('--my', (event.clientY / innerHeight - .5).toFixed(3));
    });

    const guia = document.createElement('div');
    guia.className = 'guia';
    guia.setAttribute('aria-hidden', 'true');
    const icono = document.createElement('img');
    icono.src = document.querySelector('link[rel="icon"][type="image/svg+xml"]').href;
    icono.alt = '';
    const texto = document.createElement('span');
    guia.append(icono, texto);
    document.body.append(guia);
    let x = 0, y = 0, gx = 0, gy = 0, cuadro = 0;
    const seguir = () => {
        gx += (x - gx) * .2;
        gy += (y - gy) * .2;
        guia.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
        cuadro = Math.abs(x - gx) + Math.abs(y - gy) > .3 ? requestAnimationFrame(seguir) : 0;
    };
    document.addEventListener('pointermove', event => {
        x = event.clientX + 18;
        y = event.clientY + 18;
        if (!guia.classList.contains('esta-visible')) { gx = x; gy = y; }
        const zona = event.target.closest?.('[data-cursor]');
        texto.textContent = zona ? zona.dataset.cursor : '';
        guia.classList.toggle('tiene-texto', Boolean(zona));
        // Se aparta donde hay que leer o escribir con precisión.
        guia.classList.toggle('esta-visible', !event.target.closest?.('form, dialog, .cabecera'));
        cuadro ||= requestAnimationFrame(seguir);
    });
    document.documentElement.addEventListener('pointerleave', () => guia.classList.remove('esta-visible'));

    const tablero = document.querySelector('[data-tablero]');
    tablero.classList.add('se-arrastra');
    tablero.addEventListener('pointerdown', event => {
        const ficha = event.target.closest('li');
        if (!ficha || event.button) return;
        const inicio = {x: event.clientX - (Number(ficha.dataset.x) || 0), y: event.clientY - (Number(ficha.dataset.y) || 0)};
        ficha.classList.add('en-mano');
        ficha.setPointerCapture(event.pointerId);
        const mover = e => {
            ficha.dataset.x = e.clientX - inicio.x;
            ficha.dataset.y = e.clientY - inicio.y;
            ficha.style.setProperty('--x', `${ficha.dataset.x}px`);
            ficha.style.setProperty('--y', `${ficha.dataset.y}px`);
        };
        ficha.addEventListener('pointermove', mover);
        ficha.addEventListener('lostpointercapture', () => {
            ficha.classList.remove('en-mano');
            ficha.removeEventListener('pointermove', mover);
        }, {once: true});
    });
}

// Guarda la pantalla «Volvemos en un momento» para mostrarla si la web no responde.
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).catch(() => {});
    });
}
