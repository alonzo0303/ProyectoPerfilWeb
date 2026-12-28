package com.gnew.tienda;

import static org.junit.jupiter.api.Assertions.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

/** Verifica respuestas HTTP reales y que Maven haya incluido los recursos. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class TiendaApplicationTests {
    @LocalServerPort
    private int port;

    private HttpResponse<String> get(String path) throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            return client.send(HttpRequest.newBuilder(
                    URI.create("http://localhost:" + port + path)).GET().build(),
                    HttpResponse.BodyHandlers.ofString());
        }
    }

    @Test
    void inicioYAliasMuestranLaWebComercial() throws Exception {
        for (String path : new String[] {"/", "/alsha-inicio"}) {
            var response = get(path);
            assertEquals(200, response.statusCode());
            assertTrue(response.body().contains("data-servicio=\"ALSHAFACTURAS SaaS\""));
            assertTrue(response.body().contains("id=\"solicitud-form\""));
        }
    }

    @Test
    void unaDireccionInexistenteMuestraLaPantallaDeAlshaGroup() throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            var response = client.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/no-existe"))
                    .header("Accept", "text/html").GET().build(), HttpResponse.BodyHandlers.ofString());
            assertEquals(404, response.statusCode());
            assertTrue(response.body().contains("No encontramos esa página."));
            assertFalse(response.body().contains("Whitelabel"));
            assertFalse(response.body().contains("Algo falló"));
        }
    }

    @Test
    void estilosScriptsEImagenesEstanDisponibles() throws Exception {
        for (String path : new String[] {"/css/site.css", "/js/site.js",
                "/imagenes/simbolo.svg", "/imagenes/icono.svg", "/favicon.ico", "/sw.js", "/sin-conexion.html", "/css/aviso.css",
                "/imagenes/alshafacturas-venta.webp",
                "/fuentes/schibsted-grotesk.woff2", "/js/image-viewer.js", "/imagenes/servicio-perfil-700.webp"}) {
            assertEquals(200, get(path).statusCode(), path);
        }
    }

    @Test
    void losRecursosDeLaPaginaLlevanHuellaYSeGuardanEnElNavegador() throws Exception {
        String html = get("/").body();
        assertTrue(html.contains("id=\"i-whatsapp\""), "Faltan los iconos SVG");
        var recursos = java.util.regex.Pattern.compile("/(?:css|js|imagenes|fuentes)/[\\w-]+\\.\\w+")
                .matcher(html).results().map(java.util.regex.MatchResult::group)
                .filter(ruta -> !ruta.matches(".*-[0-9a-f]{32}\\.\\w+")).toList();
        assertTrue(recursos.isEmpty(), "Recursos sin huella: " + recursos);
        var conHuella = java.util.regex.Pattern.compile("/(?:css|js|imagenes|fuentes)/[\\w-]+-[0-9a-f]{32}\\.\\w+")
                .matcher(html).results().map(java.util.regex.MatchResult::group).distinct().toList();
        assertFalse(conHuella.isEmpty());
        for (String path : conHuella) {
            var response = get(path);
            assertEquals(200, response.statusCode(), path);
            assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("max-age=31536000"), path);
        }
    }
}
