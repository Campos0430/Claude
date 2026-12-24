# «Lo que ignoramos» — kit de producción de Shorts

Canal de divulgación en español (España) de Rubén: YouTube @loqueignoramoses (UCJtNzOk9QpT6nn2UV1Vgjgw) e Instagram loqueignoramoses.
Este repo contiene todo lo necesario para que una sesión nueva produzca Shorts con el mismo estilo. **Habla siempre con Rubén en español.**

## Flujo diario (un Short al día desde el 07-12-2026, con aprobación)

> **07-12-2026 (Rubén):** a partir de ahora, **un solo Short diario**. Hueco de publicación: entre semana 20:30, sábado y domingo 19:00 (hora de Madrid).

1. **Guion.** Elegir 1 tema nuevo y verificables (noticias científicas recientes de la última semana o curiosidades sólidas) que NO estén ya en el canal: revisar SIEMPRE la sección «Temas ya publicados» de este README y, si hay créditos, también `vidiq_channel_videos` (canal de arriba, formato short). No repetir nunca un tema (petición de Rubén, 21-11-2026). Variar áreas (espacio, biología, historia/arqueología, física, psicología, tecnología). Evitar temas que YouTube/Instagram puedan restringir (drogas, violencia explícita, sexo, salud polémica) salvo que se traten con enfoque divulgativo y portada neutra.
2. Verificar cada dato con búsqueda web antes de escribir. Si el gancho propuesto es exagerado o falso, ajustarlo y decirlo. Nada engañoso.
3. Entregar por cada tema (con `SendUserMessage`, son para leer):
   - **Guion para ElevenLabs**: 220–260 palabras (≈ 85–100 s), números escritos con letras, frases cortas, gancho fuerte en la primera frase, cierre con una pregunta al espectador.
   - Pregunta en pantalla · 3 títulos · texto de portada (máx. 4 palabras) · descripción SEO de YouTube con hashtags · **debajo** la descripción para Instagram · fuentes (enlaces).
4. **Voz**: conector ElevenLabs → `creative_generate_speech` con `voice_id: alVwHikmUqVhndrBggwB` (voz clonada «Yo» de Rubén), `model_id: eleven_v4`, `generations_count: 1` (plan Creator, ~1 crédito por carácter; nunca repetir una generación para reintentar). Tras ~20 s, `creative_get_generations` da el `full_res_url`; descargarlo con curl. Si el dominio elevenlabsusercontent.com está bloqueado, pedir a Rubén que descargue el mp3 desde el flow y lo envíe. Montar cada Short con Lemo-Opuscar (sección «Montaje con Lemo-Opuscar») y enviar con `SendUserFile` el MP4 + la portada PNG, más la hora prevista de publicación.
5. Cuando Rubén responda «ok» (aprobación explícita), subir y programar (sección «Publicación»), sin vidIQ. Sin «ok», no publicar nunca.

**Horas de publicación** (Europa/Madrid): entre semana **14:30** y **20:30**; sábados y domingos **11:00** y **19:00**. Si un día ya pasó la primera hora, usar la siguiente franja libre.

## youtube-agent-skill (obligatorio desde el 03-12-2026, petición de Rubén)

Rubén pidió usar los skills de [Jakeschincariol/youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) (MIT). Están copiados en `skills/yt-*` (licencia en `skills/LICENSE-youtube-agent-skill`); `setup.sh` los instala en `~/.claude/skills/` y copia el perfil de voz `youtube/voice.md` a `~/.claude/youtube/voice.md`. Antes de cada paso, leer el `SKILL.md` del skill correspondiente. **Las reglas de Rubén de este README mandan si chocan con un skill** (p. ej. el final lleva pregunta + línea de suscripción aunque `/yt-script` pida «una sola petición»; la portada admite hasta 4 palabras aunque `/yt-package` prefiera 3).

Adaptación al español (hecha el 03-12-2026): `hookscore.py` y `title.py` solo entendían inglés (todo daba WEAK y «Unclassified»). Se añadieron listas en español (números escritos con letras, tuteo, palabras de riesgo y de curiosidad, palabras vacías) y patrones `match_es` para las 21 fórmulas de `hooks.json`. Sigue siendo una heurística: una nota baja es motivo para mirar otra vez, no para descartar.

Cómo encaja en el flujo diario:
- **Elegir temas** (opcional, si hay créditos): `/yt-viral` con datos de `vidiq_outliers`/`vidiq_channel_videos` pasados a `swipe.py` (multiplicador sobre la mediana de cada canal). No usar `yt-dlp` (la red del sandbox lo bloquea) ni sesiones con credenciales.
- **Guion** → `/yt-script`: escribir 5 ganchos con las 21 fórmulas, puntuarlos con `python3 -I ~/.claude/skills/yt-script/hookscore.py ganchos.txt`, usar el mejor y mandar a Rubén los dos mejores con su nota y la fórmula. Marcar cada bloque del guion con `[EN PANTALLA: …]` (sirve luego para el TREATMENT y el montaje).
- **Títulos y portada** → `/yt-package`: escribir 10 títulos, pasarlos por `python3 -I ~/.claude/skills/yt-package/title.py titulos.txt --thumb "TEXTO PORTADA"` y mandar los 3 mejores con su nota y el problema de cada uno. La portada no repite palabras del título (misma promesa, otras palabras), ≤ 60 caracteres en el título y el sujeto dentro de los 40 primeros (feed del móvil).
- **Descripción** → `/yt-seo`: las dos primeras líneas dicen qué da el vídeo con las palabras que alguien buscaría; escribir las 3 búsquedas que debería ganar y comprobar que sus palabras están en el título y en esas dos líneas; como mucho 15 etiquetas (`tags` en el destino YOUTUBE del borrador de vidIQ), solo de desambiguación.
- **Comentario fijado y respuestas** → `/yt-comment`: al día siguiente, leer comentarios (`vidiq_video_comments`), clasificarlos en preguntas / correcciones / elogios / provocaciones, proponer respuestas de < 30 palabras y cuál fijar. Responder solo con el «ok» de Rubén.
- **Retención** → `/yt-retention` cuando Rubén pase el CSV de retención de YouTube Studio. `/yt-audit` y `/yt-plan` solo si los pide. `/yt-shorts`, `/yt-edit` y `/yt-chapters` no aplican (no hay vídeos largos).
- La «puerta» de los skills («ship it, or change it?») ya es nuestra regla: nada se publica sin el «ok» de Rubén.

## Inicios más impactantes (petición de Rubén, 28-11-2026: obligatorio)

Objetivo: que el espectador se intrigue en los 3 primeros segundos y se quede hasta el final. Revisar estas reglas antes de escribir el guion y antes de montar.

**Guion: la primera frase**
- Máximo 10–12 palabras, que se digan en menos de 3 s. Nada de contexto, nombres de universidades ni «Un estudio dice…» al principio.
- Abre una pregunta en la cabeza del espectador y no la cierres hasta el final (bucle abierto). Fórmulas que funcionan, siempre con datos reales:
  - Contradicción: «Este animal no debería poder vivir así… y vive.»
  - Amenaza o consecuencia: «Algo más pequeño que un átomo puede reventar una estrella.»
  - Misterio sin resolver: «Dentro de este animal hay algo que nadie había visto nunca.»
  - Dato imposible con un número: «Siete veces más pequeño que lo mínimo que creíamos posible.»
  - Tú: «Tu cerebro hace esto cada noche y no te enteras.»
- La segunda frase sube la apuesta o promete el pago: «Y lo que hace ahí dentro aún no lo entiende nadie.» Prohibido prometer algo que el vídeo no cumple.
- Cada 10–15 s, un nuevo gancho («Pero lo raro viene ahora», un giro, un número sorprendente) para que no caiga la retención.

**Montaje: los 3 primeros segundos**
- Fotograma 1 = la imagen más espectacular del vídeo (el clímax, la explosión, el detalle imposible), no el plano de presentación. Si hace falta, empezar con un «flash-forward» de 1,5–2,5 s del clímax y volver al principio con un corte fuerte.
- Criterio para el flash-forward (decidido 28-11-2026, Rubén lo deja a nuestro juicio): usarlo cuando el vídeo tenga un clímax visual claro que llegue tarde (explosión, revelación, transformación), y no en todos los vídeos para que no se vuelva predecible; como guía, en uno de cada dos o tres. El clímax se enseña sin explicarlo (que quede la pregunta «¿qué es esto?»), y se vuelve al inicio con un rebobinado o corte seco y una frase tipo «Para entenderlo, hay que empezar aquí». Si el dato fuerte ya se ve en el primer plano, ir en orden.
- Movimiento rápido desde el fotograma 1 (empuje o giro de cámara visible en el primer medio segundo) y un corte o cambio visual antes de los 2 s.
- Texto del gancho enorme y corto: 2–5 palabras, centrado, ≥ 120 px, legible en el móvil sin sonido. Nada de titulares de dos líneas con antetítulo al principio.
- Sonido: impacto o golpe en el fotograma 0 (sin fundidos de entrada) y la voz arrancando en el primer medio segundo.
- Comprobar: el primer fotograma tiene que funcionar por sí solo como miniatura y entenderse sin audio. Revisar los fotogramas 0, 0,5, 1, 2 y 3 s en una hoja aparte antes de renderizar.

## Fotos reales (permitido de vez en cuando, petición de Rubén, 28-11-2026)

Cuando ayude a que el espectador vea «el de verdad» (el animal, el fósil, la imagen del telescopio, la micrografía del estudio, la sonda…), se puede enseñar una foto real dentro del vídeo 3D. No en todos los vídeos: solo cuando lo real impresione más que la recreación o la confirme.
- **Licencia:** solo dominio público, CC0 o CC BY (con su crédito). Fuentes buenas: NASA/JPL/Hubble/Webb (dominio público o con crédito de NASA), ESA (CC BY-SA 3.0 IGO, con crédito), NOAA, USGS, NIH/CDC PHIL, Wikimedia Commons filtrando por licencia, y las figuras de artículos con licencia CC BY (comprobar la licencia del artículo). Nada NC, nada con «todos los derechos reservados», nada de stock ni de notas de prensa sin licencia clara. Ante la duda, no se usa.
- **Honestidad:** solo una foto del elemento real del que se habla (si es otra especie u otro objeto parecido, no). Rótulo pequeño en pantalla «Foto real · <fuente>» o «Imagen real del telescopio · <fuente>», y el crédito completo también en la descripción de YouTube y de Instagram. Si la imagen es una ilustración de artista, se dice «Ilustración».
- **Personas:** nunca fotos de personas reales reconocibles.
- **Cómo integrarla:** dentro del estilo (p. ej. una ficha o pantalla en el mundo 3D, un corte que pasa de la recreación a la foto con el mismo encuadre, o la foto apareciendo con un movimiento lento de cámara), 1,5–4 s, con un efecto de sonido propio (obturador, diapositiva, pitido de instrumento…). Funciona muy bien como revelación («Y este es el de verdad») o como cierre del gancho.
- Descargar la imagen con curl/WebFetch desde la fuente oficial, guardar la URL y la licencia en `FACTS.md`/`CREDITS` del proyecto y decirlo en el adelanto a Rubén (qué foto, de dónde y con qué licencia).

## Montaje con Lemo-Opuscar (obligatorio desde el 23-11-2026)

> **27-11-2026 (Rubén):** le gustó el **estilo 3D realista** del short48: render three.js propio con el motor y la postproducción de Lemo-Opuscar (bloom, ACES), estrellas con superficie procedural, gas con partículas y textos tipo documental. Código en `lemo/latido3d/` (render ~0,6 s/fotograma). No quiso `glass-product`; el `colored-pencil` y el `hologram-hud` para este tema le parecieron poco animados o poco realistas.
> **Música:** cada vídeo lleva una banda nueva compuesta para él; no reutilizar la del ukelele + caja de música (`lemo/jonathan_popup/audio2/score.py`) ni repetir bandas de otros Shorts. Herramientas: `tools/subs.py` (subtítulos desde words.json), `tools/mix.sh` (mezcla −14 LUFS; `SG`/`FG` ajustan el latido/efectos y el foley), `tools/final.sh` (montaje + comprobaciones + hoja de 16 fotogramas).

Petición de Rubén: **todos los vídeos se hacen con las plantillas de vídeo de Lemo-Opuscar**, en un **estilo 3D que encaje con el tema**, **ignorando el estilo del canal** (paleta noche/cian/ámbar, cerebro, logo final, plantilla de `template/`) y con la **música de fondo que mejor le convenga** (compuesta según la paleta sonora del estilo). La sección «Montaje» de más abajo queda solo como referencia técnica (alineado de palabras, render por trozos, mezcla).

1. Clonar la biblioteca: `git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar /home/claude/ext/lemo-opuscar` (MIT). Leer `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` y el `styles/<slug>/STYLE.md` elegido. El catálogo está en `styles/README.md`.
2. **Elegir un estilo 3D** (three.js) distinto según el tema y variar entre días. Probados: `colored-pencil` (lápiz de color, mundo 3D redibujado), `hologram-hud` (wireframe holográfico; espacio/tecnología), `paper-popup` (libro desplegable de papel). Otros 3D: `brick-toy`, `tilt-shift`, `lowpoly-island`, `glass-product`, `memphis-diorama`, `iso-picture-book`, `crayon-world`, `white-model`, `map-explainer`, `data-physical` (solo con datos reales exactos), `microscope`. Evitar los ✦ (necesitan generador de imágenes).
3. Escribir `TREATMENT.md` antes de abrir la demo; luego copiar el motor de `styles/<slug>/demo/` al proyecto (nunca editar la biblioteca) y adaptarlo. Código de los tres vídeos ya hechos en `lemo/` (más `ojosgata3d/` = 3D de dibujos amables con personajes y gata por código) de este repo (jonathan = colored-pencil, supernovas = hologram-hud, jonathan_popup = paper-popup): reutilizar sus scripts de render (`render.mjs`/`render.js`, `queue.sh`), que funcionan sin GPU (SwiftShader, sin supersampling, ~1–4 s/fotograma con 2 núcleos).
4. Formato: 1080×1920, 30 fps. Voz: la de ElevenLabs de siempre (voz «Yo»), transcrita y alineada con `tools/transcribe.py` + `tools/align.py` para los subtítulos (en el formato que marque el `STYLE.md`, solo en español).
5. **Música**: componer una banda original con los instrumentos de la paleta sonora del estilo (`core/audio/sampler.py`, `pluck.py` o síntesis numpy; `sh tools/fetch.sh instruments <lib>` si hace falta) más los efectos del propio estilo (`core/audio/sfx.py` o síntesis propia, ver 5b). Voz ~10 dB por encima de la música, música atenuada bajo la voz, mezcla final a −14 LUFS (pico real ≤ −1 dB).
5b. **Efectos de sonido a medida del vídeo** (petición de Rubén, 23-11-2026): cada efecto tiene que estar sincronizado con algo que pasa en pantalla (sacar los tiempos del propio código: `window.EV`, giros, pop-ups, carteles, contadores…) y sonar al material del estilo (papel en `paper-popup`, lápiz en `colored-pencil`, relés/pitidos en `hologram-hud`…), según el §7 «Sound palette» del `STYLE.md`. **No reutilizar los whoosh/ding/clics de Remotion de `rsfx/` ni la lista de efectos del montaje antiguo.** Ejemplo completo: `lemo/jonathan_popup/audio2/foley.py` (foley de papel por eventos) y `score.py` (fondo de ukelele y caja de música).
6. Portada 1080×1920 en el mismo estilo, texto de ≤4 palabras. Sin créditos ni marca de LemoLab/Opus en el vídeo. Mapas: solo costas, sin fronteras (DIRECTOR.md §13).
6b. **Primer plano del protagonista antes de renderizar** (petición de Rubén, 04-12-2026: obligatorio): antes de lanzar el render completo, sacar fotogramas a resolución completa (1080×1920, no la hoja reducida) del animal u objeto protagonista en primer plano y entero, y mirarlos con Read. Tiene que reconocerse como lo que es (cuerpo con volumen, bien iluminado, sin caras invertidas ni piezas hundidas en el fondo) y caber completo en algún plano. Si parece un cable, una mancha o una cinta, se arregla antes de renderizar.
6c. **Ojos, boca y aletas pegados al cuerpo y visibles al moverse** (petición de Rubén, 06-12-2026: obligatorio): en animales hechos por código, los ojos, la boca y las aletas tienen que ir sobre la piel (no dentro del volumen del cuerpo) y deformarse con el mismo movimiento (p. ej. la misma ondulación del nado en el shader: hornear la posición en la geometría con `geometry.translate` para que el `position` del shader esté en el espacio del cuerpo). En el short65 los ojos quedaron dentro de la cabeza y la ondulación los tapaba. Comprobar en varios fotogramas de un plano en movimiento (no en uno solo) que el ojo se ve siempre.
7. Revisar con hojas de fotogramas antes y después de renderizar; reencodar a <95 MB (`-c:a copy`) si hay que subirlo a GitHub.

## Lemo-Opuscar «pro» (obligatorio desde el 24-12-2026, petición de Rubén: «con Lemo-Opuscar y mejorados al máximo»)

Los Shorts se siguen montando con Lemo-Opuscar, pero siempre con estas mejoras (módulos en `lemo/pro/`, ejemplo completo en `lemo/tetrapro3d/`; copiar `lemo/pro` como `pro/` dentro del proyecto y sus fuentes a `fonts/`):
- **Enfoque de cine** (`pro/post.js`): `const develop = createPost(renderer, scene, cam, W, H)` sustituye a `composer.render()`. Por plano: `foc` = distancia de la cámara al objetivo y `ap` (≈ 0,6 primeros planos, 0,3 planos medios, 0,03–0,06 esquemas con rayos o líneas finas). `exp` ≈ 1,5 con los materiales de siempre. Lo transparente no escribe profundidad y sale borroso: añadir una copia con `colorWrite:false, transparent:true, renderOrder:20` (ver `DEPTHM` en `p2_sets.js`).
- **Subtítulos palabra a palabra** (`pro/captions.js`): sustituyen a `subs()`; el color de la palabra activa cambia por sección. Entonces, menos rótulos grandes.
- **Color físico** (`pro/optics.js`): color de láminas y películas finas calculado (alas, escamas, nácar, pompas), con las medidas reales del estudio.
- **Animales con piel de verdad** (`pro/tetra.js`): escamas instanciadas una a una, aletas con radios, ojo con iris y reflejo. Para otro pez, cambiar los perfiles `PT/PB/PW` y `marks()`; para pelo o plumas, el mismo sistema de piezas instanciadas sobre la superficie. `setEnv()` da el color del agua o del entorno a todos los reflejos.
- **Título del gancho dentro de la escena**, detrás del protagonista y dándole luz (`SIGN`/`sign()` en `p2_fish.js`); que se lea entero en el fotograma 0. Apagar el degradado oscuro de arriba mientras está visible.
- **Sonido** (`pro/score_ejemplo.py`): sala con reverberación, música que baja bajo la voz y sonidos que explican la idea. La banda se compone nueva en cada Short.
- Comprobar siempre: nada demasiado oscuro ni zonas negras, rayos que no tapen ojos, rótulos que no pisen los subtítulos. Render ≈ 1 s/fotograma (≈ 15 min con 2 procesos).
- Al unir los trozos, comprobar que están todos (número de fotogramas = duración × 30).

## Fotos reales como recorte (petición de Rubén, 06-12-2026)

Rubén quiere, en los vídeos que lo necesiten, imágenes reales «como si fueran un recorte» para enseñar cómo es de verdad: tarjeta con borde blanco, algo girada, con sombra y cinta, y rótulo «Foto real · fuente» (o «Ilustración · fuente» si no es foto). Código: `cutout()` en `lemo/clipper3d/p4_overlay.js`. El proxy del sandbox bloquea Wikimedia y la NASA (403): si no se pueden descargar, pedir a Rubén que suba las imágenes al chat (y el autor/licencia de las de Commons).

## Temas ya publicados (no repetir)

> **Ojo (14-12-2026):** el hueco del martes 15-12 a las 20:30 ya está ocupado por el short75 (Mercurio). Antes de programar, mirar `vidiq_social_post_list` (gratis) para no pisar un hueco ya programado; si hoy ya hay algo, usar el siguiente día libre.

Actualizar esta lista cada vez que un Short se publique o programe (fecha · tema). Si vidIQ no tiene créditos, esta lista es la referencia. Es posible que falten Shorts antiguos: ante la duda, preguntar a Rubén antes de producir.

- Caer en un agujero negro
- Tardígrados
- Un día en Venus
- La medusa inmortal
- Amnesia infantil
- Krakatoa
- Árboles vs. estrellas
- El pulpo
- La señal Wow!
- El mito de las bacterias
- Los experimentos de Libet
- Teorema del mono infinito (short33)
- Altermagnetismo, el tercer tipo de magnetismo (short34)
- Cannabis en una tumba de Siberia, Tunnug 1 (short35)
- Estrella muerta / enana blanca que «late» cada 8 minutos (GPM J0715−1141)
- 21-11-2026 · El hombre de Rødhals, testigo de la llegada de la agricultura (short37)
- 21-11-2026 · Scaphokogia huachafo, la ballena con la cara más torcida (short38)
- 22-11-2026 · Supermontañas de Gondwana bajo la Antártida (short39)
- 23-11-2026 · Águilas que cazan babuinos en Ennedi, Chad (short40)
- 23-11-2026 · Jonathan, la tortuga de 194 años: su ADN y epigenoma (short41)
- 24-11-2026 · Supernovas fallidas: estrellas que mueren sin explotar, hueco de 12–16 masas solares (short42)
- 24-11-2026 · Acantilados de hielo en cráteres de Marte, Alba Mons (short43)
- 25-11-2026 · El contador del sueño: neuronas de presión de sueño en ratones (short44)
- 25-11-2026 · Yakamys, el roedor de 30 kg de Tailandia conocido por dos dientes (short45, brick-toy)
- 25-11-2026 · 21 idiomas, un mismo significado en el cerebro, MIT (short46, memphis-diorama)
- 26-11-2026 · La Voyager 1 a un día luz de la Tierra
- 27-11-2026 · Un virus antiguo (PTERV1) apagó un gen del cerebro del chimpancé, Lund (short47, paper-popup) · programado 14:30
- 27-11-2026 · El último latido de una estrella moribunda, IRAS 06530-0213, ALMA (short48, 3D realista) · programado 20:30
- 28-11-2026 · Cerdo de mar: bacteria Abyssoplasma bajo su piel, Universidad de Tokio (short49, 3D realista abisal) · programado 11:00
- 28-11-2026 · Agujero negro primordial del tamaño de un átomo que destruye una estrella, MIT (short50, 3D realista) · programado 19:00
- 29-11-2026 · El colmillo del narval: dos hélices opuestas, Nature Communications (short51, 3D realista ártico + rayos X) · programado 11:00
- 29-11-2026 · Un positrón atrapado durante meses, Northwestern (short52, 3D realista de laboratorio) · programado 19:00
- 30-11-2026 · El área de Wernicke también produce el habla, UCSF/Science (short53, 3D realista de cerebro) · programado 14:30
- 30-11-2026 · Vaticinaria gulicola, la almeja que vive en el esófago de un erizo abisal, ZooKeys (short54, 3D realista abisal + rayos X) · programado 20:30
- 01-12-2026 · LAP1-B, la galaxia químicamente más primitiva (240 veces menos oxígeno que el Sol), JWST/Nature (short55, 3D realista espacial) · programado 14:30
- 01-12-2026 · Tordos sargento que golpean maquetas de culebra toro pero casi no tocan las de cascabel, Oregon State/Behavioral Ecology (short56, tilt-shift; tordos con alas de plumas y vuelo completo) · programado 20:30
- 02-12-2026 · Puercoespín enano mexicano que brilla en 3 colores bajo luz UV, ECOSUR/Neotropical Biology and Conservation (short57, 3D realista: bosque nocturno, linterna UV; primero se hizo en lowpoly-island y Rubén pidió pasarlo a 3D realista) · programado 14:30
- 02-12-2026 · Hera ve el cráter del tamaño de un estadio que dejó DART en Dimorfos, ESA (short58, 3D realista espacial) · programado 20:30
- 03-12-2026 · Un Nobel de 1961 (Békésy, código de lugar) y los graves que vibran sincronizados en la cóclea de cobayas, OHSU/Science Advances (short60, white-model: cóclea blanca con proyección de luz) · programado 14:30
- 03-12-2026 · La estrella zombi de la supernova de 1181 (Pa 30), collares de nudos vistos por Gemini Norte, ApJ (short59, 3D realista espacial) · programado 20:30
- 04-12-2026 · Chaetoderma shenloong y sus dracosferas («bolas de dragón»: orgánulo de más de 20 membranas lleno de bacterias), HKUST/Nature Communications (short62, 3D realista: corte del lodo + interior de la célula; Rubén pidió rehacer el gusano porque no se veía bien: animal entero en madriguera vertical, y ojo con el orden de los triángulos en tubos propios, que estaban del revés) · programado 14:30 · YouTube 8QHlszjPygs
- 04-12-2026 · Gaia DR4: 23 agujeros negros dormidos nuevos (26 en total), el más cercano a ~650 años luz, ESA (short61, 3D realista espacial) · programado 20:30 · YouTube cI-ptNW8bSo
- 05-12-2026 · Amelia y Lisha, gorilas medio hermanas que forman una «escalera viviente» para esquivar una barrera eléctrica, Universidad de Tel Aviv/Primates (short63, 3D realista con tramo de cámara de seguridad) · programado 11:00 · YouTube RDgFtCIfXi0
- 05-12-2026 · Tromerosaurus solumons, tiranosaurio de Alberta que perdió medio brazo en vida y sobrevivió, Journal of Vertebrate Paleontology (short64, 3D realista + rayos X; Rubén pidió rehacer el dinosaurio: cuerpo con volumen, muslos integrados, patas apoyadas en el suelo, cabeza de tiranosaurio y animal entero en los planos generales) · programado 19:00 · YouTube o07Z-EtUyxU
- 06-12-2026 · Matalotes azules de 130 años en el río Misuri: otolitos y carbono 14 de las bombas, Communications Biology (short65, 3D realista submarino + laboratorio del otolito) · programado 11:00 · YouTube RTiesr9UhdU
- 06-12-2026 · Welopōʻai, el trío de estrellas que no debería existir a 28 años luz (enana roja + 2 enanas blancas), Astronomy & Astrophysics (short66, 3D realista espacial + cúpula de Gemini Norte) · programado 19:00 · YouTube vvBctcGi9oI

- 07-12-2026 · Colibrí rufo de unos 3 g que voló 6.526 km de Alabama a Alaska en 38 días, transmisor solar BlūMorpho de 0,06 g leído por Bluetooth, Universidad de Memphis/Ecology and Evolution (short67, 3D realista: jardín + globo con la ruta; foto real de Commons como recorte) · programado 14:30 · YouTube icnSGkKokZE
- 07-12-2026 · Europa Clipper roza la Tierra (3.228 km, 3-12-2026) como tirachinas gravitatorio rumbo a Europa, NASA (short68, 3D realista espacial + corte de Europa; recortes: ilustración NASA/JPL y Europa real de Galileo) · programado 20:30 · YouTube v49Oy5uKNJM
- 08-12-2026 · Homo erectus vivió en la selva tropical del sur de China hasta hace ~184.000 años: 8 dientes de las cuevas de Baxian y Naxian (Guangxi), 5 métodos de datación, esmalte = orangutanes, estroncio hacia el norte de Vietnam, Nature (short69, 3D realista: vuelo kárstico con río, cueva, premolar paramétrico, rayos X, globo; código en lemo/erectus3d) · programado 20:30 · YouTube nQ2WV_J6kY8 (portada pendiente: vidIQ sin créditos)
- 09-12-2026 · Karl ve los ojos de su gata Luna en caras humanas tras quitarle parte del lóbulo temporal derecho (palinopsia/prosopometamorfopsia), Dartmouth/Cortex (short70, 3D de dibujos amables: personajes redondos, Luna gata atigrada, salón pastel; la primera versión con bustos de escayola a Rubén le dio miedo: evitar caras humanas realistas o de maniquí) · programado 20:30 vía vidIQ · YouTube SPH8FFEWKUo (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 10-12-2026 · Las neuronas del calamar colibrí (Euprymna berryi) nacen fuera del cerebro: «fuentes neurales» (órganos de la cámara anterior) con dos chorros, al cerebro central y al lóbulo óptico; cerebro ×200 en meses, Harvard/Johns Hopkins/MBL, Science (short71, 3D realista: fondo de arena nocturno + cabeza en rayos X con células marcadas en verde; código en lemo/calamar3d) · programado 20:30 vía vidIQ · YouTube se0JlKZeh-s (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 11-12-2026 · TOI-2535 b, el primer «planeta que desaparece»: júpiter caliente cuyos tránsitos (TESS 2019–2026) se adelantaban/retrasaban hasta 6 h, cada vez más rasantes, y en 2026 dejaron de verse; órbita en precesión por un vecino no detectado; 30–50 años para volver, UCLA/ApJ Letters (short72, 3D realista espacial: silueta sobre la estrella, satélite TESS, curva de luz sincronizada, órbita-peonza; código en lemo/planeta3d) · programado 20:30 vía vidIQ · YouTube QGluxXrdoxQ (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 12-12-2026 · Thamnophis citlaltepetl, la culebra de jarretera que pasó 57 años en un frasco (capturada en 1965, «desconcertante» en 1972, un estudiante del INHS vio su raya dorsal en 2022; 6 vivas en los bosques de niebla de Veracruz/Hidalgo, ~50 rasgos, ADN ≈5 %), ZooKeys (short73, 3D realista: colección de frascos + bosque de niebla + ADN + Pico de Orizaba + bosque perdiendo superficie; serpiente por código con marcos «arriba = Y» suavizados para que la raya no se retuerza; código en lemo/serpiente3d) · programado domingo 13-12 19:00 vía vidIQ · YouTube dIi7rBFwN_A (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 14-12-2026 · Los caballos fabrican sulfuro de hidrógeno (el gas de los pedos) en sus células y sus mitocondrias lo usan como combustible: gen Cars1 duplicado (Cars1-b), sin la copia la respiración cae casi un 50 %, enzima SQOR que lo neutraliza; burros y cebras sí, rinocerontes no; visto en células, Vanderbilt/Nature Communications (short74, 3D realista: caballo por código con SDF + Marching Cubes, cabeza esculpida con perfil de quijada redonda y hocico ancho tras dos rondas de correcciones de Rubén —«cara muy fina»—, crin y cola de mechones, IK de galope; célula/mitocondrias, ADN, burro/cebra/rinoceronte; código en lemo/caballo3d) · programado 20:30 vía vidIQ · YouTube KxpCW2AIG4I (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 15-12-2026 · Mercurio llega a 430 °C y tiene hielo en cráteres polares en sombra eterna (pruebas de Messenger, 2012: capa de >3 km si cubriera una ciudad como Washington); BepiColombo (ESA+JAXA) tardó 8 años y 9 sobrevuelos (1 Tierra, 2 Venus, 6 Mercurio) para frenar y el 9-12-2026 se separó en MPO y Mio (short75, producido el 14-12 en otra sesión paralela que también lo llamó short74; 3D realista espacial: relieve de Mercurio horneado en cubemap, cráter polar con sombras reales, losa de hielo sobre ciudad, esquema de caída hacia el Sol con velocímetro, espiral de sobrevuelos, BepiColombo por código, dos órbitas + campo magnético; código en lemo/mercurio3d) · programado martes 15-12 20:30 vía vidIQ · YouTube WbZK7_7kk14 (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 16-12-2026 · Incendiamoeba cascadensis, la «ameba de fuego» del P. N. Volcánico Lassen: se divide a 63 °C (techo anterior de eucariotas ~60 °C), se mueve a 64 °C, tras 5 min a 70 °C se enquista y se recupera al enfriar; proteínas con carga + y genes extra de reparación del ADN; ADN parecido en Yellowstone y Nueva Zelanda, Syracuse/NASA, Cell (22-09-2026; ScienceDaily 14-12) (short76, 3D realista con gramática de microscopio: ameba por shader deformable que se divide y enquista, arroyo volcánico con vapor, termómetro, proteínas y ADN; `microscope` puro no se pudo usar por falta de micrografías libres; código en lemo/ameba3d) · programado miércoles 16-12 20:30 vía vidIQ · YouTube R6ziecwmhDs (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 18-12-2026 · Sorex miipuvuchi, la musaraña Miipʉvʉchi de las montañas de San Juan (Colorado): primer mamífero terrestre nuevo de EE. UU. desde 1938, 1,1–3 g, ~7,6 cm, cráneo 1,3 cm, 9 ejemplares en >125.000 noches de trampa (7 en 2012, 2 en 2024) en dos sitios de Haycamp Mesa, 2.300–2.600 m, micro-TC + genoma, «diminuta» en ute, CU Boulder/Journal of Mammalogy (short77, 3D realista en macro: musaraña por código con pelo por capas (shell fur) en shader propio, columna animada con ojos/orejas/patas colocados con la misma función de superficie —ojo: el lado −z se obtiene con π − ángulo, no con −ángulo—, hojarasca con fondo bokeh pintado, moneda genérica y regla; cráneos SDF + rayos X; relieve de San Juan de día/noche/incendio; código en lemo/musarana3d) · programado viernes 18-12 20:30 vía vidIQ · YouTube qwZA5PEzRwQ (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 18-12-2026 · Tragar calma la sed antes de que el agua llegue a la sangre: en ratones, las neuronas de la sed del órgano subfornical se callan en segundos al tragar (también con agua salada o tragando en seco); PIEZO2 detecta la presión del trago y avisa por un circuito faringe-prosencéfalo; el agua tarda minutos en llegar a la sangre y hasta 2 h en repartirse; en personas, 4 sorbos pequeños calman más que retener el agua en la boca, Universidad Nacional de Seúl/Neuron, 17-12-2026 (short78, 3D realista: vaso de agua, garganta en esquema sin cara, vaso sanguíneo, cronómetro, ratón por código —adaptado de la musaraña del short77— bebiendo de un biberón, cerebro translúcido de ratón, PIEZO2 como hélice en la membrana; código en lemo/sed3d) · programado viernes 18-12 14:30 vía vidIQ a petición de Rubén (el hueco de 20:30 lo ocupa la musaraña, programada por otra sesión) · YouTube OFBwTyZ8834 (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 19-12-2026 · Primeras imágenes del telescopio espacial Roman de la NASA (7-12-2026): mosaico del centro de la Vía Láctea de 28 campos y 10 gigapíxeles con más de 300 millones de estrellas, hecho en menos de un día (más de medio millón de teles 4K / 45 manzanas a resolución completa; campo ~100 veces el de las cámaras del Hubble); el coronógrafo tapó >99,9999 % de la luz de Beta Carinae (113 años luz) con espejos deformables de ~10 pm; ~100.000 planetas en tránsito previstos en 5 años, NASA (short79, 3D realista espacial: vuelo por el bulbo con 320.000 puntos + polvo, galaxia renderizada a textura HDR y troceada en 28 teselas, imagen tumbada sobre una ciudad de bloques con rejilla de televisores, Roman por código, espejo deformable de facetas hexagonales con RoomEnvironment, Beta Carinae con picos de difracción, máscara y planeta que aparece; sin foto real porque el proxy bloquea la NASA; código en lemo/roman3d) · programado sábado 19-12 19:00 vía vidIQ · YouTube xAjVirOoc20 (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 20-12-2026 · Praearcturus gigas, el escorpión más grande conocido: ~1 m (unas 4 veces el mayor actual, Gigantometrus swammerdami), pinza de más de 16 cm, hace ~415 millones de años (Devónico inferior, Lochkoviense) en llanuras de ríos de Inglaterra y Gales, antes de los árboles; fósiles sin cola descritos en 1871 como crustáceo gigante tipo cochinilla, >150 años en el NHM de Londres; Howard, Garwood, Edgecombe y Legg, Palaeontology 69(3) e70064 (junio 2026; ScienceDaily lo difundió el 15-12) (short80, 3D realista: escorpión por código con IK de patas y pinzas que chasquean, guitarra de 1 m para la escala, orilla de río devónica con plantas tipo Cooksonia, cochinilla, cajón de museo con losas y fantasmas fresnel; sin foto real por falta de licencia libre; código en lemo/escorpion3d) · programado domingo 20-12 19:00 vía vidIQ · YouTube HKi4G06vJWM (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 21-12-2026 · La rata topo desnuda respira en parte por la piel: suelta por ella de media un 5 % de su CO₂ (un individuo 18,4 %; otros mamíferos adultos < 1 %); solo las crías recién nacidas absorben O₂ por la piel (2,4 % de media, una 23,7 %), y baja al crecer; con 8 % de O₂ o 10 % de CO₂ baja; dato extra: aguanta 18 min sin oxígeno (Park et al., Science 2017); Dzal, Sackville, Brauner, Milsom y Pamenter, Proc. R. Soc. B (Universidad de Ottawa, 16-12-2026) (short81, 3D realista: rata topo por código con SDF + Marching Cubes, piel con arrugas por bump en el shader y venas que brillan, incisivos, pelos sensoriales, partículas de CO₂/O₂ que salen o entran de la piel; túnel, cámara-nido grande, corte de tierra de sabana, respirómetro de dos compartimentos y comparación con el ratón de lemo/sed3d; Rubén pidió quitar las zonas en negro: luz ambiente y niebla marrón en la tierra, fondos de laboratorio más claros; código en lemo/ratatopo3d) · programado lunes 21-12 20:30 vía vidIQ · YouTube F5oQlyT2zp0 (portada pendiente: vidIQ sin créditos, la pone Rubén)
- 22-12-2026 · Buitres de la selva con ADN de cachalote: bastoncillos de pico y cloaca de 45 buitres (buitres rey en la península de Osa, Costa Rica, y en la Amazonía peruana; buitres de cabeza amarilla mayores en Perú) con ADN de 86 especies (13 primates, 13 roedores, 8 xenartros, 5 felinos —jaguar, puma, ocelote, margay, yaguarundí—, 2 cetáceos: cachalote y cachalote enano, solo en los buitres rey de Costa Rica, probablemente de ballenas varadas); ADN de vaca en todos los buitres rey de Costa Rica y el 80 % de los de Perú; un rastro no prueba que se lo comieran; Whitworth et al., Biology Letters 22(12), diciembre 2026 (producido el 21-12 como «short81» en otra sesión paralela a la de la rata topo, aquí short82; 3D realista: buitre rey por código con alas plegadas o desplegadas con 6 primarias, gorguera gris en el cuello, cabeza desnuda naranja/morada con carúncula y ojos sobre la piel; selva de Osa con copas instanciadas y el Pacífico, playa con cachalote varado de cabeza en caja y cachalote enano, trampa de jaula, muro de 86 baldosas de ADN con los grupos reales, potrero con postes; marimba + foley; sin foto real; código en lemo/buitre3d) · programado martes 22-12 20:30 vía vidIQ · YouTube EcpnXTWJlro (portada pendiente: vidIQ sin créditos, la pone Rubén)

- 23-12-2026 · Agujeros negros supermasivos «a la fuga»: tras una fusión, si las ondas gravitacionales salen asimétricas el agujero nuevo recibe una patada (simulaciones: hasta ~4.000 km/s ≈ 14 millones de km/h); si no escapa, oscila por su galaxia como un péndulo y va más rápido en el centro polvoriento → predicción de ELTE (Raffai, Haiman y Frei, 2016): agujero más rápido = cuásar más rojo; comprobado en ~104.700 cuásares del SDSS (muy tapados 6 % → 20 % entre lentos y rápidos); pista estadística, no prueba; «~la mitad con fusión reciente» muy incierto; Bécsy et al., MNRAS 550(4) 2026 (ScienceDaily 22-12) (short83, 3D realista espacial: agujero negro por código con disco Doppler + halo lensado + anillo de fotones, lámina de espacio-tiempo de líneas con ondas cuadrupolares asimétricas y frente de onda, galaxia con péndulo y polvo, nube de 100.000 puntos + barras, rejilla de 100 cuásares, Vía Láctea con Sgr A*; todos los tiempos cuelgan de words.json; banda «fuga» de bajo analógico + armónica de cristal y chirp de ondas gravitacionales; ElevenLabs falló 3 veces con «Query rejected by admin query settings» sin cobrar y al 4.º funcionó; código en lemo/agujeros3d) · programado miércoles 23-12 20:30 vía vidIQ · YouTube 9CBSHRiIrq8 (portada pendiente: vidIQ sin créditos, la pone Rubén)

- 24-12-2026 · Las células de la raya azul del tetra neón (pez de acuario, 4 cm) convertidas en láseres: raya sin pigmento azul, pilas de ~20 láminas de guanina (~27 nm) que hacen de espejo; tejido de 4 peces ya muertos + tinte fluorescente + pulsos de luz azul → al pasar un umbral, láser verde; solo ~3 % de la luz llega a los cristales; no decir «primer láser animal» (ya había con alas de mariposa y plumas); Liu et al., Florida Polytechnic/Youngstown, APL Photonics, 22-12-2026 (short84, 3D realista: tetra por código con raya iridiscente en el shader, acuario con fondo desenfocado en un render aparte —función `shoot()` de p4_overlay.js, sirve para otros vídeos—, célula con láminas, láser de dos espejos, mesa óptica, 100 luces, implante hipotético; código en lemo/tetra3d) · programado jueves 24-12 20:30 vía vidIQ · YouTube m5a4zcDlSfI (portada puesta con vidIQ: los 20 créditos diarios gratuitos se reclaman con `vidiq_daily_credits_claim` y bastan para la portada)

## Montaje (≈ 50 min por Short en render)

```bash
cd /home/claude && git clone --depth 1 https://github.com/Campos0430/claude kit && ./kit/setup.sh
./kit/new_short.sh short36 <DURACIÓN>        # DURACIÓN = duración del mp3 + ~3.5 s para el logo final
cd short36 && cp <mp3> voz.mp3 && python3 /home/claude/transcribe.py voz.mp3 wh.json
# guardar el guion exacto en guion.txt y alinear:
python3 /home/claude/align.py guion.txt wh.json words.json && cp words.json web/
```

Después escribir `web/objects.js` y `web/scenes.js` siguiendo los ejemplos de `examples/short33..35` (mono infinito, magnetismo, tumba de Siberia):
- Motor: Three.js r149 + canvas 2D encima (`ctx`). Escena 3D `world` con luces y bokeh (brainbase.js). Si no se usa el cerebro: `brain.visible = false`.
- **Cerebro 3D** (si el tema lo pide): usar el de brainbase.js tal cual, con los dos hemisferios juntos y solo una raya divisoria. No experimentar con otros modelos.
- `SC` = lista de escenas `{a, b, f(t)}` sincronizadas con `words.json`; `CUTS` = tiempos de corte. Helpers: `pop`, `chip`, `stamp`, `kicker`, `panel`, `text`, `ctaPill`, `orbitCam`, `look`, `proj`, `prog`, `eIO`, `eOut`, `back`, `C.{cyan,amber,white,night}`.
- Zonas: texto superior y ≈ 250–480; subtítulos en y ≈ 1410 (no tapar); texto inferior y ≈ 1150–1320. Última escena: pregunta + logo «LO QUE / IGNORAMOS».
- `web/overlay.js`: cambiar la regex `HOT` (palabras resaltadas) y los dos tiempos del final (fin de subtítulos = fin del habla, logo ≈ +0.15 s).
- Paleta: noche #0B1426, cian #3FD0E8, ámbar #F5A623, blanco #F4F1EA. Estilo 3D estilizado + motion graphics, nada de imágenes reales de personas (las fotos reales de otros elementos se permiten: ver «Fotos reales»).

Revisión obligatoria antes de renderizar: `node render3d.js stills t1 t2 …` y `./sheet.sh chk/a.jpg t1 t2 …` (4 por fila); mirar las hojas con Read y corregir solapes, objetos fuera de cuadro, textos ilegibles. Render: `./queue.sh` en segundo plano (timeout 7200000).

**Sonido**: `sound.py` (música procedural + SFX). Editar `DUR`, `CUTS`, `SECT` (acordes por sección), el fin `while tcur <` (= hora del logo) y el fade final, y el bloque de SFX. **Los efectos son los de Remotion** (`rsfx/n_*.wav`: whoosh en cortes, whip en sellos, ding SOLO 1–2 veces por Short (petición de Rubén, 20-11-2026: demasiados «ding» suenan repetitivos; para datos clave usar sobre todo switch, mouse-click o shutter-modern, alternándolos), switch en chips, mouse-click en contadores/tarjetas, page-turn en cronologías, shutter-old/modern en fotos/análisis). Ver `examples/short35/sound.py`.
Mezcla a −14 LUFS:
```bash
ffmpeg -v error -y -i voz.mp3 -i music.wav -i sfx.wav -filter_complex "[0]aresample=48000,apad=whole_dur=DUR,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,asplit[v][sc];[1]volume=0.13[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[md];[2]volume=0.5[s];[v][md][s]amix=inputs=3:normalize=0[o]" -map "[o]" -t DUR mix_pre.wav
ffmpeg -v error -y -i mix_pre.wav -af "volume=5.9dB,alimiter=limit=0.72,aresample=192000,alimiter=limit=0.86,aresample=48000" mix.wav   # ajustar el volumen hasta I = -14.0
```
Montaje final: concat de `parts/q_*.mp4` + mix.wav, `libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 256k -t DUR -movflags +faststart`. Comprobar blackdetect/freezedetect, LUFS y una hoja de 16 fotogramas.

**Portada** (siempre, sin fallos visuales, con gancho): `cover/bg.js` renderiza un fondo 3D, `cover/cover.html` compone texto tipo pegatina (2 bloques, blanco y ámbar, MontBlack) + un elemento central llamativo; `node cover/shot.js` → PNG 1080×1920. Ver ejemplos.

## Publicación (solo tras el «ok» de Rubén)

> **Programar con vidIQ** (petición de Rubén, 24-11-2026; sustituye a la del 23-11). Solo tras su «ok» a los vídeos. Si el prompt de la tarea programada aún dice «NO uses vidIQ», manda esta nota: Rubén lo cambió el 24-11.
> - `vidiq_video_upload` con `localFile` NO funciona desde el sandbox: usar la URL raw de la rama `videos` (paso 1).
> - Al actualizar un borrador con varios destinos, enviar `publishAt` de CADA destino: si se cambia solo uno, el otro puede quedarse sin hora.
> - Si un destino trae `pacing.too_close`, ofrecer a Rubén la `suggestedPublishAt`.
> - Plan gratis: 3 subidas a YouTube al día por vidIQ (se reinicia a medianoche del Pacífico). `vidiq_update_video_thumbnail` cuesta 5 créditos: sin créditos, avisar a Rubén de que ponga la portada él en YouTube Studio.
> - 09-12-2026: subir el MP4 (`vidiq_video_upload` con url), crear el borrador y `vidiq_social_post_publish` cuestan 0 créditos aunque el saldo esté a 0; solo la portada (`vidiq_update_video_thumbnail`, 5) y `vidiq_channel_videos` (5) los necesitan.
> - Mezcla: dejar el pico real en −2,2 dB antes del AAC (con −1,5 el AAC llegó a +0,1 dBFS). 09-12-2026: con `tools/mix.sh` (−2,4 dB) el AAC del short71 llegó a +0,7 dBFS; se arregló con `lowpass=f=15500` + `alimiter=limit=0.62` dos veces (con sobremuestreo a 192 kHz) y ajuste a −14 LUFS: −3,8 dB tras el AAC.

1. Subir el MP4 a la rama `videos` de este repo y usar la URL raw pública:
   `https://raw.githubusercontent.com/Campos0430/claude/videos/<archivo>.mp4` → `vidiq_video_upload` (url) → uploadId.
   No hace falta subir la portada aquí: el `thumbnailImageId` del borrador NO se aplica (comprobado el 17-11-2026). La portada se pone en el paso 4.
2. `vidiq_social_post_draft_create` con dos destinos: YOUTUBE (UCJtNzOk9QpT6nn2UV1Vgjgw, título elegido, descripción SEO como `text`, `privacyStatus: public`, `publishAt` a la hora acordada, categoría 27 Educación) e INSTAGRAM (29701781146124881, descripción de Instagram como `text`, mismo `publishAt`).
3. Enseñar el borrador a Rubén si cambia algo; con su «ok», `vidiq_social_post_publish`. Comprobar con `vidiq_social_post_status` hasta que el destino YOUTUBE esté `completed` y anotar el videoId de su `postUrl`.
4. **Portada de YouTube (obligatorio):** convertir cada portada a JPG (`ffmpeg -i portada.png -q:v 2 pNN.jpg`, < 2 MB), subirla a la rama `videos` y llamar a `vidiq_update_video_thumbnail` (channelId UCJtNzOk9QpT6nn2UV1Vgjgw, videoId, `thumbnail` = URL raw del JPG; 5 créditos). Funciona aunque el vídeo esté programado y aún privado. En Instagram vidIQ no permite elegir la portada del Reel: avisar a Rubén de que la cambie desde la app si quiere.
5. Después vaciar la rama `videos` (borrar la rama falla por el proxy): repo nuevo en /tmp con solo un README, `git checkout -b videos`, commit y `git push -f origin videos`.

Subir el MP4: repo nuevo en /tmp, `git checkout -b videos`, copiar el MP4, commit y `git push -f origin videos` (probado el 16-11-2026: raw.githubusercontent.com lo sirve como application/octet-stream y vidiq_video_upload lo importa).

Si GitHub rechaza el push, pedir a Rubén que suba el MP4 con `vidiq_file_upload` (selector de archivos) y seguir igual.

> **28-11-2026:** el `git push -f` a la rama `videos` lo bloquea el sistema de seguridad. Alternativa probada: subir los MP4 y las portadas JPG a una rama nueva sin forzar (`videos-AAAA-MM-DD`, p. ej. `videos-2026-11-28`) y usar `https://raw.githubusercontent.com/Campos0430/claude/videos-AAAA-MM-DD/<archivo>`. No se puede vaciar ni borrar después; avisar a Rubén para que borre esas ramas cuando quiera.
