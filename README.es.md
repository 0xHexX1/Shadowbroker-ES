<p align="center">
  <h1 align="center">🛰️ S H A D O W B R O K E R</h1>
  <p align="center"><strong>Interceptación global de amenazas — Plataforma de inteligencia geoespacial en tiempo real</strong></p>
</p>

> 🇪🇸 **Versión en español.** Este es un fork traducido y endurecido del proyecto
> original de **BigBodyCobain**. Consulta [`CAMBIOS-ES.md`](CAMBIOS-ES.md) para la
> atribución y la lista de cambios. Licencia: **AGPL-3.0** (la misma que el original).
> El README completo en inglés sigue disponible en [`README.md`](README.md).

---

## ¿Qué es?

**ShadowBroker** es una plataforma de inteligencia de fuentes abiertas (OSINT)
que reúne telemetría pública y en tiempo real de **más de 60 fuentes** en un
único mapa oscuro tipo «sala de operaciones»: aviones, barcos, satélites, zonas
de conflicto, cámaras CCTV, interferencias de GPS, dispositivos conectados a
internet, escáneres policiales, nodos de radio mesh y eventos geopolíticos de
última hora — todo actualizándose en directo en una sola pantalla.

Construido con **Next.js**, **MapLibre GL**, **FastAPI** y **Python**. Más de 40
capas de datos activables.

### No introduce vigilancia nueva
El proyecto **no crea capacidades de vigilancia nuevas**: agrega y visualiza
conjuntos de datos que **ya son públicos**. Es totalmente de código abierto, así
que cualquiera puede auditar qué datos se consultan y cómo. No incluye telemetría
de producto, analíticas ni cuentas de usuario.

---

## Funciones destacadas

- ✈️ **Aeronaves** — Vuelos comerciales, privados y militares vía ADS-B. Resalta
  el Air Force One y aviones presidenciales.
- 🚢 **Marítimo** — Más de 25.000 barcos vía AIS: cargueros, buques militares,
  pesqueros y yates.
- 🛰️ **Espacio** — Satélites en órbita coloreados por tipo de misión, con redes
  de estaciones terrestres SatNOGS y TinyGS.
- 🌍 **Peligros** — Terremotos, erupciones volcánicas, incendios activos
  (NASA FIRMS), alertas meteorológicas y calidad del aire.
- 🏭 **Infraestructura** — Centrales eléctricas, centros de datos, bases
  militares, cortes de internet y más de 11.000 cámaras CCTV públicas.
- 📡 **SIGINT** — Nodos KiwiSDR (radio de onda corta), escáneres policiales,
  Meshtastic y radioaficionados APRS.
- 🗺️ **Dossier por clic derecho** — Clic derecho en cualquier punto de la Tierra
  para ver país, jefe de estado, resumen de Wikipedia y foto Sentinel-2.
- 🔎 **Kit de reconocimiento** — IP, DNS, WHOIS/RDAP, sanciones OFAC, CVE, BGP/ASN
  (proxy en el servidor, solo para el operador local).
- 🛰️ **SAR** — Detección de cambios en el terreno a través de nubes.
- 📨 **Telegram OSINT** — Vistas previas de canales públicos geolocalizadas en el mapa.
- 🎨 **Modos visuales** — DEFAULT, SATÉLITE, FLIR (térmico), NVG (visión nocturna),
  CRT (terminal retro).

## 🇪🇸 Novedades de esta versión en español

- **Interfaz en español**, seleccionable desde el menú de idioma (y detectada
  automáticamente si tu navegador está en español).
- **Titulares de noticias traducidos automáticamente.** Las noticias llegan en
  inglés desde decenas de fuentes y se traducen en el servidor una vez por ciclo
  de actualización. Se controla con `NEWS_TRANSLATE_TARGET` (ponlo a vacío o `en`
  para desactivarlo y ver los titulares originales).
- **Buscador de capas.** Escribe «barco» o «avión» en el panel de Capas de datos
  para filtrar entre las más de 40 capas al instante.
- **Menú simplificado:** 7 grupos de capas en vez de 10.
- **Cámaras CCTV que se actualizan solas.** El 95 % de las cámaras del mapa son
  fotos que las administraciones de tráfico publican cada 15–60 s, no vídeo.
  Antes se quedaban congeladas al abrirlas; ahora se refrescan solas al ritmo
  que permite cada fuente. Las que emiten vídeo real siguen en directo como
  antes.

---

## Instalación rápida (Docker)

Requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/) o
Docker Engine.

```bash
git clone <URL-DE-ESTE-REPOSITORIO>
cd Shadowbroker
docker compose up -d
```

Abre **http://localhost:3000** en el navegador.

### Verlo desde otro ordenador de tu red
Por defecto, la app solo escucha en `localhost`. Para acceder desde otro equipo
de tu red local, crea un archivo `.env` junto a `docker-compose.yml` con:

```env
BIND=0.0.0.0
```

Reinicia (`docker compose up -d`) y accede desde el otro equipo usando la IP local
de tu ordenador, por ejemplo **http://192.168.1.15:3000**.
(Para saber tu IP en macOS: `ipconfig getifaddr en0`.)

---

## 🔒 Seguridad (recomendado)

Esta versión viene **endurecida** para uso doméstico. La configuración de
seguridad se controla desde `.env` (que **no debe subirse nunca** a un repositorio
público, porque contiene tu clave de admin):

```env
# Protege los endpoints sensibles (recon, ajustes). Usa una cadena larga y aleatoria.
ADMIN_KEY=pon-aqui-una-clave-larga-aleatoria

# No unirse a la red mesh pública experimental
MESH_INFONET_FLEET_JOIN=false
MESH_INFONET_ALLOW_CLEARNET_SYNC=false

# Puente MQTT de Meshtastic desactivado
MESH_MQTT_ENABLED=false
```

Además, `docker-compose.override.yml` aplica `no-new-privileges` y
`cap_drop: ALL` a los contenedores, y desactiva el transporte Tor y los overrides
de desarrollo.

> **Consejo:** en lugar de exponer los puertos a toda la red (`BIND=0.0.0.0`),
> lo más seguro es dejarlo en `localhost` y acceder desde otros equipos mediante
> un **túnel SSH** o **Tailscale**.

### ⚠️ Aviso de privacidad
La red **InfoNet es un testnet experimental**. La privacidad **NO está
garantizada**. El cifrado de extremo a extremo aún está en desarrollo. **No
transmitas nada sensible por ningún canal** — trata todas las vías como públicas.

---

## Licencia y créditos

- **Código y proyecto original:** BigBodyCobain — https://github.com/bigbodycobain/Shadowbroker
- **Licencia:** GNU AGPL-3.0 (ver [`LICENSE`](LICENSE)) — este fork mantiene la
  misma licencia.
- **Traducción al español y endurecimiento:** ver [`CAMBIOS-ES.md`](CAMBIOS-ES.md).

Si a su vez haces un fork de este proyecto, **mantén intactos** el archivo
`LICENSE`, los avisos de copyright y las etiquetas de «experimental / la
privacidad no está garantizada».
