# 🎬 Guión de vídeo — ShadowBroker en español

> Guión pensado para un vídeo de ~8–12 min presentando la herramienta a tu
> comunidad. Cada bloque tiene **[EN PANTALLA]** (lo que se ve/haces) y
> **🎙️ (lo que dices)**. Adáptalo a tu estilo.

---

## 0. Gancho / Intro (0:00 – 0:30)

**[EN PANTALLA]** El mapa oscuro girando, lleno de iconos (aviones, barcos,
satélites) moviéndose en tiempo real. Modo STYLE en FLIR o NVG para efecto.

🎙️ «Esto que ves aquí no es una película. Cada avión, cada barco, cada satélite
que se mueve en este mapa es una señal **pública y real** que está ocurriendo
ahora mismo en el mundo. Se llama ShadowBroker, es de código abierto, y hoy te
enseño cómo funciona… en español.»

---

## 1. Qué es ShadowBroker (0:30 – 2:00)

**[EN PANTALLA]** Vista general del mapa. Vas señalando con el ratón capas
distintas mientras hablas.

🎙️ «ShadowBroker es una plataforma de **inteligencia de fuentes abiertas**
—lo que se llama OSINT— que junta en un solo mapa más de 60 fuentes de datos
que ya son públicas: transpondedores de aviones, señales AIS de barcos, datos
orbitales de satélites, terremotos, incendios, cámaras de tráfico, radios de
malla… Todo eso normalmente está desperdigado en mil webs y APIs distintas.
Esta herramienta lo pone **todo junto, en una sola pantalla**.»

🎙️ «Muy importante y lo digo desde el principio: **no crea vigilancia nueva**.
Solo recoge y visualiza datos que **ya son públicos**. Y es totalmente abierto,
así que cualquiera puede auditar qué datos se consultan y cómo.»

**[EN PANTALLA]** Muestra el selector de idioma y cámbialo a **Español**.

🎙️ «Y como veis, lo he traducido al español para que sea más fácil de seguir.»

---

## 2. El mapa y las capas (2:00 – 4:30)

**[EN PANTALLA]** Abre el panel **CAPAS DE DATOS** (izquierda). Ve activando y
desactivando grupos: AERONAVES, MARÍTIMO, ESPACIO, PELIGROS…

🎙️ «Todo se organiza en **capas**. Puedo encender solo lo que me interese.»

Ideas de cosas concretas que enseñar (elige 3–4 para no aburrir):
- **AERONAVES** → «Aquí están todos los aviones emitiendo su posición. Se pueden
  filtrar los militares, los jets privados… incluso resalta el Air Force One.»
- **MARÍTIMO** → «Barcos: cargueros, buques militares, y hasta yates de
  multimillonarios.»
- **ESPACIO** → «Satélites en órbita, coloreados por tipo de misión.»
- **PELIGROS** → «Terremotos, incendios activos por satélite de la NASA,
  alertas meteorológicas.»
- **INFRAESTRUCTURA** → «Centrales eléctricas, centros de datos, cortes de
  internet, cámaras CCTV públicas.»

**[EN PANTALLA]** **Clic derecho** en cualquier punto del mapa (por ejemplo, un
país).

🎙️ «Un truco muy chulo: clic derecho en cualquier parte del mundo y te saca un
**dossier** del país: jefe de estado, población, un resumen de Wikipedia y la
última foto de satélite Sentinel-2.»

---

## 3. Búsqueda y estilos (4:30 – 5:30)

**[EN PANTALLA]** Usa el buscador «Busca coordenadas, lugar o indicativo…».
Luego el botón **ESTILO** para cambiar entre DEFAULT / SATÉLITE / FLIR / NVG / CRT.

🎙️ «Puedo buscar coordenadas, un lugar o el indicativo de un avión. Y cambiar el
estilo visual: satélite, térmico, visión nocturna, o modo terminal retro.»

---

## 4. Instalación (5:30 – 7:30)

**[EN PANTALLA]** Una terminal. Muestra los comandos.

🎙️ «Instalarlo es sencillo, solo necesitas **Docker**. Se clona el repositorio
y se levanta con Docker Compose.»

```bash
git clone <URL-DE-TU-REPOSITORIO>
cd Shadowbroker
docker compose up -d
```

🎙️ «Y ya está: abres el navegador en `localhost:3000`. Si quieres verlo desde
**otro ordenador de tu casa**, usas la IP local de tu equipo, por ejemplo
`http://192.168.1.15:3000`.»

**[EN PANTALLA]** Abre la app en el navegador del móvil o de otro portátil por la
IP, para demostrarlo.

---

## 5. Seguridad — habla claro (7:30 – 9:30)

> Este bloque te da mucha credibilidad. Es lo que diferencia un vídeo serio.

🎙️ «Ahora, algo que casi nadie cuenta y que me parece obligatorio: **esto hay
que instalarlo con cabeza.** Os enseño lo que yo he cambiado para que sea
seguro en una red doméstica:»

- **La mesh pública desactivada.** 🎙️ «Por defecto, el programa se unía a una
  red P2P experimental con nodos desconocidos. Yo eso lo he apagado.»
- **Clave de administrador.** 🎙️ «He puesto una contraseña de admin para que las
  funciones sensibles —el reconocimiento de red, Shodan— no las pueda usar
  cualquiera que esté en mi WiFi.»
- **Contenedores con privilegios mínimos.** 🎙️ «Los contenedores de Docker
  corren sin permisos extra.»
- 🎙️ «Y un aviso honesto: la parte de mensajería cifrada es **experimental**.
  Los propios creadores dicen que la privacidad **no está garantizada todavía**.
  Así que no lo uséis para nada sensible.»

---

## 6. Créditos y cierre (9:30 – fin)

**[EN PANTALLA]** Muestra el repositorio original en GitHub y tu fork.

🎙️ «El mérito de esta herramienta es de su creador original, **BigBodyCobain**.
Yo solo la he traducido al español y la he asegurado un poco para la comunidad.
Es software libre con licencia AGPL, así que respetad siempre la autoría.
Os dejo el enlace a mi versión en español en la descripción.»

🎙️ «Si te ha gustado, suscríbete, y dime en comentarios qué capa quieres que
explore a fondo en el próximo vídeo. ¡Nos vemos!»

---

## ✅ Checklist antes de grabar
- [ ] App arrancada y sana (`docker compose ps`).
- [ ] Idioma puesto en **Español** en la app.
- [ ] Déjala ~5 min encendida antes de grabar (las capas tardan en cargar la
      primera vez — verás el aviso «STARTUP CACHE»).
- [ ] Ten a mano un par de zonas «interesantes» ya localizadas para el directo.
- [ ] **NO** enseñes en pantalla tu archivo `.env` ni tu `ADMIN_KEY`.
- [ ] Ten claros los avisos de seguridad del bloque 5 (dan mucha seriedad).
