# short80 · Praearcturus gigas, el escorpión de 1 metro — TREATMENT

Estilo: Lemo-Opuscar «3D realista» (motor three.js r170 + ACES + bloom suave). Escorpión por código (unidades en metros, escala 0,8 → ≈1 m):
caparazón y terguitos elipsoides con quitina procedural (ruido de color + micro-relieve en el shader), cola de 5 segmentos encadenados + télson,
pedipalpos anidados (fémur → patela → pinza con dedo fijo y dedo móvil que se abre y cierra), 8 patas con IK de dos huesos y marcha por fases
(pies apoyados, sin patinar). Cochinilla por código (placas solapadas). Guitarra por código (1 m) para la escala. Orilla de río del Devónico:
terreno con cauce serpenteante, agua con ondas en el shader, plantas bajas ramificadas tipo Cooksonia (instanciadas, sin árboles), calima.
Cajón de museo: madera, fieltro, 3 losas con el fósil aplanado (mismo escorpión, sin cola ni patas), etiqueta de 1871; «fantasmas» con fresnel
aditivo (cochinilla ámbar = lectura de 1871; escorpión completo cian = fósiles mejor conservados).
Duración 58,6 s · 1080×1920 · 30 fps. Voz «Yo» (ElevenLabs v4), 57,1 s. Render ~1,3–2 s/fotograma, 2 trabajadores, ~25 min.

| t (s) | Plano |
|---|---|
| 0–3,06 | Escorpión andando hacia cámara; «1 METRO»; la guitarra se desliza a su lado en 1,3 s. |
| 3,06–6,6 | Picado; en 5,45 se convierte en cochinilla; sello «¿UNA COCHINILLA?». |
| 6,6–14,1 | Vuelo sobre la llanura del río; contador 415 millones; «ANTES DE LOS ÁRBOLES»; «GRAN BRETAÑA». |
| 14,1–18,8 | Lateral con corchete ≈1 m; entra el escorpión actual más grande (×4, ≈23 cm). |
| 18,8–22,24 | Primer plano de las pinzas que chasquean; corchete «+ de 16 cm». |
| 22,24–23,98 | Giro rápido de cámara, oscurece: «LO RARO VIENE AHORA». |
| 23,98–36,46 | Cajón: losas a trozos y sin cola, 1871, cochinilla fantasma, «+150 AÑOS» en el museo. |
| 36,46–44,68 | Escorpión fantasma encaja sobre los fragmentos; sello «ES UN ESCORPIÓN». |
| 44,68–49,28 | Solo en la llanura, grúa hacia arriba: «CASI SIN RIVALES». |
| 49,28–52,44 | De frente con los pedipalpos levantados: pregunta SÍ/NO. |
| 52,44–58,6 | Suscripción; vuelve al encuadre del fotograma 0 (bucle). |

Sonido (`audio/sound.py`): banda nueva en Re menor dórico a 84 bpm (cuerdas graves con arco, tambor de marco, flauta de hueso; en el museo, clave
pulsado sobre pad oscuro). Foley: clics de quitina de las patas calculados con la misma fórmula de la marcha, chasquidos de pinza (cuando el dedo
móvil se cierra en el código), guitarra que cae + rasgueo al aire, río y viento, losas de piedra, papel, contadores, brillo de los fantasmas, sellos.
Sin foto real: no se encontraron fotos de los fósiles con licencia libre (y el proxy bloquea Wiley).
