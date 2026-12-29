# Cambios de la entrega

1. Carpeta `resources` en minúsculas para su inclusión en Maven y compatibilidad con Linux.
2. Inicio disponible en `/` y `/alsha-inicio`; controlador renombrado a `InicioController`.
3. Catálogo y botones orientados a solicitudes comerciales. Botones de perfil, web y SaaS preseleccionan el servicio.
4. ALSHAFACTURAS identificado como producto en desarrollo, con solicitud de información/acceso anticipado y condiciones por confirmar.
5. Formulario anterior de FormSubmit reemplazado por preparación local de una solicitud en WhatsApp. Ya no necesita activación de un tercero ni una redirección a localhost. El correo sigue disponible por enlace directo.
6. Sin confirmaciones falsas: preparar el mensaje no equivale a enviarlo. No hay activación automática de suscripciones ni cobros.
7. Menú móvil con estado accesible y cierre por Escape o navegación.
8. Etiquetas asociadas, campos validados, consentimiento de contacto y aviso de privacidad.
9. FAQ reparada y respuestas comerciales más claras sobre plazos, hosting, dominio y mantenimiento.
10. Eliminado CSS antiguo sin uso. Tailwind compilado y Font Awesome local, con licencia incluida.
11. Imágenes convertidas a WebP, logo reducido y carga diferida fuera del encabezado.
12. Descripción y metadatos básicos; datos personales y texto de presentación corregidos.
13. Login y dashboard vacíos retirados. Se conserva el paquete Java para limitar cambios.
14. Pruebas JavaScript funcionales y pruebas HTTP Java; instrucciones de ejecución y despliegue.

No se añadieron base de datos, pasarela de pago ni cuentas de cliente. Se deberán integrar cuando se definan el proceso de venta y los planes reales del SaaS.

## Ajustes solicitados después de la primera entrega

- Un único botón «Enviar consulta por WhatsApp»: se retiró el paso intermedio «Preparar solicitud» y el segundo botón. Sigue siendo necesario enviar el mensaje dentro de WhatsApp.
- Aviso de privacidad desplegable debajo de Alsha Group, en la primera columna del pie. El enlace del consentimiento lo abre.


## Lectura, encuadres y visor de imágenes

Mejora acotada sobre la rama fotos-servicios: textos de lectura a 16 px, marcos sin recortes y visor nativo de las cinco imágenes con zoom al tamaño original, cierre por Escape/fondo/botón, foco de regreso y alternativas sin JavaScript. Se conservan los archivos gráficos, la identidad, el encabezado, los títulos y el formulario. Se normaliza la ruta de recursos para Maven/Linux.

## Rediseño y velocidad

- Página rehecha con los colores de ALSHAFACTURAS: portada con el trazo de luz del encabezado anterior, secciones claras y tipografía propia (Schibsted Grotesk, alojada en el proyecto).
- ALSHAFACTURAS se muestra con pantallas del sistema (punto de venta, inventario y resumen) capturadas con datos ficticios, en lugar del montaje conceptual.
- Servicios se ilustra con webs propias (GreysiStore y Alsha Group) en lugar de montajes de ejemplo. El pie acredita las fotos de Wikimedia Commons que aparecen en las capturas de GreysiStore.
- Nuevas secciones: software a medida, soporte y mantenimiento, y cómo trabajamos. La base técnica pasa a «Sobre mí» y se retiran el bloque de código y las tarjetas de valores.
- Contacto con canales directos junto al formulario; el formulario sigue abriendo WhatsApp sin enviar nada por su cuenta.
- Encabezado que se retira al bajar y vuelve al subir. Botones y enlaces de al menos 44 px; el botón flotante de WhatsApp se oculta junto al formulario.
- Carga completa de unos 10,6 MB a unos 0,5 MB: imágenes por tamaño de pantalla, iconos SVG, compresión y caché de un año con huella de contenido.

## Mockups 3D y nueva composición

- Portada clara con texto abajo a la izquierda y un bucle 3D de GreysiStore, Botica Ya y ALSHAFACTURAS en celulares. El video (`static/video`) se pide cuando la página ya cargó, se detiene fuera de la vista y tiene botón de pausa; con movimiento reducido o ahorro de datos queda la imagen fija.
- Los cuatro servicios son tarjetas enlazadas con un mockup propio. Reemplazan las fotos ampliables y las listas anteriores.
- Fondo gris lila en toda la página, una franja lila para ALSHAFACTURAS y el contacto oscuro con el trazo de luz.
- Los mockups se generaron con capturas de los proyectos y datos ficticios.

## Portafolio y movimiento

- Nueva sección Portafolio con GreysiStore, Botica Ya (proyecto en equipo) y ALSHAFACTURAS. Cada captura completa se recorre dentro de su ventana al bajar; en celular se usa la versión móvil de cada proyecto.
- El negocio cambia en el título. Las pantallas de ALSHAFACTURAS avanzan solas en computadora, con botón de pausa.
- Pasos, fotos, preguntas y menú responden al desplazamiento. Todo es CSS y JavaScript propio, sin librerías, y se desactiva si el visitante pide reducir el movimiento.

## Identidad del lazo

- La página toma los colores del logo (morado, violeta profundo y lila) y el lazo como hilo: se dibuja en la portada, cruza las secciones, sostiene los servicios y une los pasos.
- Menú flotante siempre visible, portada con piezas de los proyectos, presentación en carpeta, tres proyectos en abanico, cinta de servicios, tablero de herramientas y el nombre a todo el ancho en el pie.
- Un botón detiene las piezas y la cinta. Todo el movimiento es CSS y JavaScript propio y se desactiva si el visitante pide reducirlo.
- Se retiran el video de la portada y las capturas grandes que ya no se usan. Los logotipos de tecnologías (`tec-*.svg`) pertenecen a sus dueños.

## Web caída y direcciones equivocadas

- `error.html` reemplaza la página de error de Spring para direcciones inexistentes y fallos internos.
- `sw.js` guarda `sin-conexion.html` en la primera visita y la muestra si el servidor o la conexión fallan; reintenta sola cada 8 segundos. Quien nunca entró ve el error de su navegador: eso se cubre en el alojamiento.
