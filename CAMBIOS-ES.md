# Aviso de modificaciones y atribución

> Este repositorio es un **fork traducido y adaptado** del proyecto original
> **ShadowBroker**, creado por **BigBodyCobain**.
>
> - Proyecto original: https://github.com/bigbodycobain/Shadowbroker
> - Licencia: **GNU AFFERO GENERAL PUBLIC LICENSE v3 (AGPL-3.0)** — se mantiene
>   íntegra en el archivo [`LICENSE`](LICENSE). Todos los derechos y avisos de
>   copyright de los autores originales se conservan.
>
> Este fork se publica **bajo la misma licencia AGPL-3.0**, como exige la
> licencia original. No se hacen afirmaciones de privacidad más fuertes que las
> del proyecto original: **la red InfoNet es experimental y la privacidad NO
> está garantizada.** Trata todos los canales como públicos.

---

## Qué se ha cambiado respecto al original

**Autor de la adaptación:** HexX ([@0xHexX1](https://github.com/0xHexX1))
**Fecha:** 10 de agosto de 2026
**Motivo:** traducción al español y endurecimiento de seguridad para uso doméstico,
orientado a la comunidad hispanohablante.

### 1. Traducción al español (interfaz)
- Añadido `frontend/src/i18n/translations/es.json` — locale español completo,
  fiel al texto original en inglés.
- Registrado el idioma español en `frontend/src/i18n/index.tsx`
  (tipo `Locale`, lista `LOCALES` y mapa `translations`).
- **Fallback a inglés** en el resolutor de i18n: antes, una clave ausente en el
  idioma activo se mostraba como su ruta cruda (`layers.aircraft`). Ahora cae a
  inglés y solo en último extremo a la clave. Esto permite añadir claves nuevas
  a `en`/`es` sin romper `fr`/`fa`/`zh-CN`.
- Migrados a i18n **todos los paneles**: capas, modal de bienvenida
  (*Informe de misión*), caché de arranque, Máquina del Tiempo, controles
  superiores, Chat Meshtastic, mapa y sus popups, feed de noticias, Ajustes,
  panel de IA, Shodan, Predicciones, kit de reconocimiento, terminal Mesh y
  todas las vistas de la terminal Infonet (mensajes, perfil, peticiones,
  mercados, exchange, gobernanza…).
- El paquete de idioma pasó de 322 a **1.417 cadenas**, con paridad exacta
  entre `en.json` y `es.json`.

> **Qué queda sin traducir y por qué.** Poco más de un centenar de cadenas
> siguen en inglés a propósito: identificadores técnicos y nombres propios
> (`ICAO`, `MMSI`, `IMO`, `SIGINT`, `SGP4`, `VIIRS`, `Polymarket`, `Kalshi`,
> `CelesTrak`, `OpenSky`…), la atribución del mapa de Meshtastic, y los listados
> de comandos de la terminal, que son sintaxis ejecutable: traducirlos rompería
> los comandos. Traducir esos identificadores empeoraría la herramienta, no la
> mejoraría.

> **Nota sobre el método.** Se probó traducción automática para el volumen
> restante y se descartó: producía errores de contexto graves («Bootstrap» →
> «Oreja», «gate face» → «cara de puerta»). Todas las traducciones aplicadas
> están escritas y revisadas a mano.

### 1b. Traducción de contenido dinámico (noticias)
Las noticias cambian a diario y llegan en inglés desde decenas de fuentes RSS/GDELT.
- Nuevo `backend/services/news_translate.py`: traduce los titulares **en el
  servidor, una vez por ciclo de actualización** (no por petición del navegador),
  con deduplicación, caché compartida y un pool de hilos acotado. Cualquier fallo
  devuelve el titular original — la traducción nunca puede romper el feed.
- Se activa con `NEWS_TRANSLATE_TARGET` (vacío o `en` = desactivado). Este fork
  lo fija a `es` en `docker-compose.override.yml`.
- Los titulares traducidos viajan como `title_translated` + `translate_to`
  junto al original; `frontend/src/lib/localizedText.ts` decide cuál mostrar
  según el idioma activo del lector.
- Ampliada la caché de traducción compartida de 512 a 4096 entradas
  (`telegram_translate.py`), que se quedaba corta con ~100 titulares por ciclo.
- Añadido el mapeo de español en `backend/services/telegram_translate.py`
  (`_SOURCE_LANG_LABELS` y `_LOCALE_TO_GOOGLE`) y fijado
  `TELEGRAM_OSINT_TRANSLATE_TO=es` para el OSINT de Telegram.

### 1d. Cámaras CCTV: auto-refresco de imágenes
El **95 % de las 21.954 cámaras** (~21.072) son *fotos fijas* que las
administraciones de tráfico republican cada cierto tiempo (DGT, Caltrans,
NYC DOT, TfL, Singapore LTA, etc.) — no son vídeo en directo, y no lo pueden
ser porque el origen no lo emite. El código pintaba la primera foto y la
dejaba congelada para siempre. Ahora:

- **Backend** — `backend/routers/cctv.py` expone `cctv_refresh_seconds_for_url()`
  (usa el `cache_seconds` del perfil de proxy, que ya conoce el ritmo de cada
  fuente). `backend/routers/data.py` añade `_annotate_cctv_refresh()` a los
  endpoints `/api/live-data/fast` y `/api/live-data/slow`, adjuntando
  `refresh_seconds` a cada cámara.
- **Frontend** — `CctvFullscreenModal.tsx` acepta la nueva prop `refreshSeconds`
  y, para tipos `image` / `satellite` / `snapshot`, arranca un `setInterval`
  al ritmo que dice el backend, forzando la recarga con `?_r=<n>` para saltarse
  la caché del navegador. El botón *play/pause* pausa/reanuda el ciclo.
- **Guardia** — mínimo 5 s entre recargas, por si el backend cambia y devuelve
  un valor absurdo. Nunca vamos más rápido que el `cache_seconds` de la fuente,
  para no machacar servidores públicos ni provocar bloqueos.
- **Feedback visual** — el modal muestra una **cuenta atrás visible**
  («próxima en 47 s») que le confirma al usuario que el ciclo está vivo,
  y un botón **«actualizar ahora»** por si no quiere esperar. Fuentes como DGT
  Spain o ASFINAG (60 s de cache) generaban la impresión de imagen congelada
  cuando el usuario esperaba solo unos segundos; con la cuenta atrás y el botón
  manual esta duda desaparece.

Cámaras de vídeo/HLS (~4 %) no cambian: siguen emitiendo en streaming como
antes. La distribución real que aplico ahora: 15 s → 9.075 cámaras, 20 s → 828,
30 s → 9.762, 45 s → 242, 60 s → 2.047.

### 1c. Menús más intuitivos
- **Buscador de capas** en el panel de Capas de datos: con más de 40 capas
  repartidas en acordeones plegados, encontrar una a base de clics era lo más
  lento del panel. Ahora se escribe («barco», «avión») y se filtra al instante;
  los grupos con resultados se despliegan solos.
- **De 10 grupos a 7.** Las tres secciones que contenían una sola capa se han
  plegado dentro del grupo temático que les corresponde, porque un acordeón de
  un elemento junto a otro de nueve solo añade clics:
  `wastewater` → Peligros, `shodan_overlay` → Infraestructura,
  `uap_sightings` → Superposiciones. Las capas en sí no cambian.

### 2. Endurecimiento de seguridad (configuración)
- `docker-compose.override.yml`: reemplazado el override de **desarrollo** del
  repo original (que activaba Tor, secretos de mesh fijos y overrides de
  desarrollo) por un override endurecido que:
  - Desactiva la mesh pública, el transporte Tor y los overrides de desarrollo.
  - Aplica `no-new-privileges` y `cap_drop: ALL` a ambos contenedores.
- `.env` (no versionado): `MESH_INFONET_FLEET_JOIN=false`, `MESH_MQTT_ENABLED=false`,
  `ADMIN_KEY` para proteger endpoints sensibles. **Este archivo no se publica.**

---

## Créditos

- **Proyecto y código original:** BigBodyCobain — https://github.com/bigbodycobain/Shadowbroker
- **Traducción al español y adaptación:** HexX ([@0xHexX1](https://github.com/0xHexX1))
- **Licencia:** AGPL-3.0 (misma que el original)
