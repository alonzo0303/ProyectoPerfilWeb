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

// La portada nombra tres negocios y termina en «negocio.»; el texto real no cambia para lectores de pantalla.
const palabra = document.querySelector('[data-palabras]');
if (palabra && movimiento) {
    const turnos = palabra.dataset.palabras.split(' ');
    const mostrar = i => {
        palabra.querySelector('.palabra__turno')?.remove();
        palabra.classList.toggle('esta-girando', i < turnos.length);
        if (i >= turnos.length) return;
        const turno = document.createElement('span');
        turno.className = 'palabra__turno';
        turno.setAttribute('aria-hidden', 'true');
        turno.textContent = turnos[i];
        palabra.append(turno);
        setTimeout(mostrar, 1100, i + 1);
    };
    setTimeout(mostrar, 1500, 0);
}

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

// El encabezado se retira al bajar y vuelve en cuanto se sube.
const cabecera = document.querySelector('.cabecera');
let posicion = window.scrollY;
window.addEventListener('scroll', () => {
    const actual = Math.max(0, window.scrollY);
    if (Math.abs(actual - posicion) < 6) return;
    const ocultar = actual > posicion && actual > 200 && menu.hidden && !cabecera.contains(document.activeElement);
    cabecera.classList.toggle('esta-oculta', ocultar);
    posicion = actual;
}, {passive: true});
cabecera.addEventListener('focusin', () => cabecera.classList.remove('esta-oculta'));

// Portada: el bucle 3D se pide cuando la página ya cargó y se detiene fuera de la vista.
const bucle = document.querySelector('[data-bucle]');
const bucleBoton = document.querySelector('[data-bucle-pausa]');
if (movimiento && 'IntersectionObserver' in window && !navigator.connection?.saveData) {
    let detenido = false;
    let visible = false;
    const actualizar = () => {
        if (visible && !detenido) bucle.play().catch(() => {});
        else bucle.pause();
    };
    bucle.addEventListener('playing', () => {
        bucle.classList.add('esta-listo');
        bucleBoton.hidden = false;
    }, { once: true });
    bucleBoton.addEventListener('click', () => {
        detenido = !detenido;
        bucleBoton.textContent = detenido ? 'Reanudar' : 'Pausar';
        actualizar();
    });
    const iniciar = () => {
        bucle.src = innerWidth < 700 ? bucle.dataset.bucleMovil : bucle.dataset.bucle;
        new IntersectionObserver(([entrada]) => {
            visible = entrada.isIntersecting;
            actualizar();
        }).observe(bucle);
    };
    if (document.readyState === 'complete') iniciar();
    else window.addEventListener('load', iniciar, { once: true });
}
