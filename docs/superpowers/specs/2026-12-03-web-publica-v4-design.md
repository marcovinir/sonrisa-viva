# Sonrisa Viva · Web pública v4 — Diseño

**Fecha:** 2026-12-03 · **Estado:** borrador para aprobar
**Maquetas:** [lienzo «Sonrisa Viva v4 — direcciones»](https://claude.ai/artifact/W8GZYQvAmcDbM4ALstafjU). La dirección elegida es la **B · Editorial nocturna**: el hero, la página completa en escritorio y la vista de teléfono.

## 1. Intención

Sonrisa Viva es un proyecto de **portafolio**: una clínica dental ficticia con reserva real.

La web pública actual funciona, pero:

- se ve genérica en colores, formas y tipografía;
- pone la reserva al mismo nivel que todo lo demás.

**El propósito de la página es que el visitante agende una cita.** Por eso, lo primero que ve es la reserva:

- un botón «Agendar cita» separado y destacado en el encabezado;
- una tarjeta en la portada con las **próximas horas libres reales**, a un clic del último paso.

Lo demás viene después, para quien todavía duda: tratamientos y precios, cómo es la visita, especialistas, testimonios, preguntas frecuentes, ubicación y WhatsApp.

**Éxito:** quien revisa el portafolio entra, ve una hora libre real, la toca y llega a «Tus datos» en un clic. Además, la página se ve como el sitio de una clínica boutique, no como una plantilla.

## 2. Objetivos, no objetivos y antiobjetivos

**Objetivos**

- Identidad nueva «Editorial nocturna»:
  - colores: azul tinta, crema y coral;
  - tipografía: Fraunces e Inter;
  - formas: arcos en las fotos y líneas finas.
- Hero con la tarjeta de reserva y las próximas horas en vivo.
- «Agendar cita» separado en el encabezado.
- En el teléfono, una barra inferior fija con «Agendar cita» y WhatsApp.
- Secciones nuevas o rehechas:
  - Tratamientos, con filtro por categoría;
  - Primera visita;
  - Especialistas;
  - Testimonios;
  - Preguntas frecuentes (7);
  - Visítanos, con mapa, dirección y horario con «abierto ahora»;
  - llamado final y pie.
- WhatsApp con mensaje prellenado: flotante en escritorio y en la barra inferior en el teléfono.
- Animaciones con CSS, todas con `prefers-reduced-motion`.
- Fotos de demostración generadas con IA, en el estilo de la marca.

**No objetivos (en esta etapa)**

- Rediseñar el **panel** (`/panel`). Solo hereda las fuentes nuevas; sus colores y su estructura no cambian.
- Rediseñar los pasos del asistente `/reservar`. Solo toma la paleta nueva, sin cambiar la estructura.
- Cambiar los correos HTML. Llevan la paleta anterior; alinearlos queda para después.
- Nuevas reglas de negocio de reserva.

**Antiobjetivos** (sería un fracaso aunque funcione)

- **Que la tarjeta del hero muestre horas que no existen.** Deben salir del mismo cálculo que usa `/reservar`, nunca inventadas ni fijas.
- **Que la página pierda accesibilidad respecto a la v3:**
  - contraste menor a 4.5:1;
  - objetivos táctiles de menos de 44 px;
  - foco invisible;
  - animaciones que ignoren «reducir movimiento».
- **Que un botón de WhatsApp o de teléfono escriba a una persona real ajena al proyecto.**
- **Que la portada se vuelva lenta:** el hero no debe esperar a las fotos ni al mapa.

## 3. Enfoques considerados

**Dirección visual.** Se maquetaron tres:

| | Dirección | Qué aporta | Por qué no / sí |
|---|---|---|---|
| A | Menta y coral | Amable, fresca, formas muy redondeadas | Correcta pero más cercana a una plantilla del rubro |
| **B** | **Editorial nocturna** | Boutique, premium, letra con serifa, fotos en arco | **Elegida por Marco.** El fondo oscuro en el teléfono se resuelve con la tarjeta clara y secciones crema |
| C | Bento atrevido | La que más llama la atención | Puede sentirse más app que clínica |

**Cómo obtener las próximas horas del hero:**

1. **Endpoint nuevo `GET /api/v1/disponibilidad/proximas/`.** *Elegido.* Es una sola petición y reutiliza `_calcular()`, el mismo cálculo de `/reservar`. Así las horas coinciden siempre.
2. **Que el frontend encadene `/disponibilidad/dias/` y `/disponibilidad/`.** Son 2 o más peticiones en serie. Con el arranque en frío de Vercel, la tarjeta tardaría el doble.
3. **Meter el calendario completo en el hero.** Es pesado y repite `/reservar`. Contradice «en dos clics».

**Cómo aplicar la identidad sin tocar el panel:**

1. **Tokens con alcance.** *Elegido.* La clase `tema-publico` redefine las variables de color de Tailwind v4 (`--color-tinta`, `--color-petroleo`, …) en las rutas del paciente, y el panel sigue igual.
   - **Componentes compartidos:** `Boton`, `Chip` y `Campo` se cambian lo mínimo, solo para leer variables nuevas con valores por defecto iguales a los de hoy. El panel no cambia en nada; las pruebas del panel y su captura lo confirman.
   - **Botón primario:** pasa a usar `--boton-fondo`, `--boton-texto` y `--boton-radio`. Sin `tema-publico` valen `petroleo`, blanco y `9999px`; con la clase, `coral`, `noche` y `6px`.
   - **Rutas con `tema-publico`:** `/`, `/reservar`, `/reservar/confirmada`, `/cita/:token` y la 404. Así el paciente no cambia de identidad a mitad del flujo.
   - **Rutas sin la clase:** `/panel/login` y todo el panel.
2. **Cambiar los tokens globales.** Cambiaría también el panel y su contraste ya validado.
3. **Componentes nuevos para la web pública.** Duplicaría `Boton`, `Campo` y los demás.

## 4. Identidad

**Colores**

| Token (nuevo nombre) | Valor | Uso |
|---|---|---|
| `noche` | `#14213D` | Fondo del encabezado, del hero, de testimonios y del llamado final; texto principal sobre crema |
| `noche-profunda` | `#0E1830` | Pie |
| `crema` | `#F6EFE6` | Fondo de las secciones claras y de la tarjeta de reserva; texto sobre `noche` |
| `arena-suave` | `#EDE3D6` | Secciones alternas (Primera visita, Visítanos) |
| `linea` | `#D9CDBE` | Separadores |
| `coral` | `#E9967A` | Botón principal, siempre con texto `noche` |
| `coral-claro` | `#F4B9A2` | Énfasis en cursiva sobre `noche` |
| `terracota` | `#8A4A35` | Rótulos y enlaces sobre crema |
| `gris-calido` | `#4A4A55` | Texto secundario sobre crema |
| `piedra` | `#C9BFB2` | Texto secundario sobre `noche` |

**Correspondencia dentro de `tema-publico`** (tokens viejos → valores nuevos):

| Token viejo | Valor nuevo |
|---|---|
| `tinta` | `noche` |
| `petroleo` | `noche` |
| `arena` | `coral` |
| `arena-claro` | `coral-claro` |
| `dorado-texto` | `terracota` |
| `marfil` | `crema` |
| `panel` | `arena-suave` |
| `borde` | `linea` |
| `texto-2` | `gris-calido` |
| `texto-3` | `gris-calido` |

`error`, `peligro` y `exito` no cambian. Si algún texto blanco queda sobre `coral`, se pasa a `noche`.

- **Contraste:** todas las combinaciones de la tabla cumplen 4.5:1 o más.
  - `noche` sobre `coral`: ≈7:1.
  - `terracota` sobre `crema`: ≈6:1.
  - `piedra` sobre `noche`: ≈8:1.
  - El constructor lo verifica con una prueba o un script y no agrega combinaciones fuera de la tabla sin medirlas.
- **Foco:** contorno de 3 px de 3:1 o más sobre crema y sobre `noche`. Se sugiere `coral-claro` sobre `noche` y `terracota` sobre crema. El constructor elige y mide.
- **Tipografía:**
  - **Fraunces** (con serifa, cursiva para el énfasis) en títulos y números.
  - **Inter** en el texto.
  - Reemplazan a Cormorant Garamond y Manrope **en toda la app**, panel incluido, para cargar solo dos familias.
- **Formas:**
  - Fotos en arco: radio superior grande y esquinas inferiores de 6 px.
  - Botones de 6 px de radio.
  - Separadores de 1 px en lugar de tarjetas con sombra.
  - Números de sección en Fraunces cursiva.
- **Iconos:** SVG de trazo, nunca emojis.

## 5. Estructura de la página `/`

Sigue la maqueta «B · Página completa». En orden:

1. **Encabezado fijo** (`noche`):
   - Logo tipográfico: «*Sonrisa* Viva».
   - Navegación a anclas: Tratamientos, Especialistas, Preguntas y Visítanos.
   - El estado del horario: «Abierto hoy hasta las 5:00 p. m.» o «Abre el lunes a las 8:00 a. m.», en lugar de un teléfono.
   - El botón coral **Agendar cita**, que lleva a `/reservar`.
   - Al bajar, se compacta como hoy.
   - **Teléfono** (por debajo de `md`): logo, botón «Agendar» de 44 px o más y menú. El menú se abre sobre `noche`, como en la v3, con Escape y foco de vuelta al botón.
2. **Hero** (`noche`):
   - Rótulo, el titular de la maqueta, la bajada y una foto en arco.
   - La **tarjeta de reserva**, descrita en §6.
   - Debajo, una franja con 3 datos: «4,9 en 320 reseñas», «12 años en Barrio Escalante» y «₡15 000 valoración».
     - El precio sale del servicio más barato de `/servicios/`, como hoy.
     - Los otros dos son texto fijo de la demo.
3. **Tratamientos** (crema):
   - A la izquierda, el título y una foto.
   - A la derecha:
     - chips de categoría («Todos» más las de `/categorias/`), con `aria-pressed`;
     - una lista numerada con nombre, descripción, duración, precio y «Reservar →» (`/reservar?servicio=<id>`).
   - Muestra 6 y luego un botón «Ver los N tratamientos» que despliega el resto.
4. **Primera visita** (`arena-suave`): tres pasos numerados (reservas, valoración, plan y precio) con el texto de la maqueta.
5. **Especialistas** (crema):
   - Los 4 dentistas de `/dentistas/`, cada uno con foto en arco, nombre con «Dr.» o «Dra.», especialidad y el enlace «Ver sus horas →» (`/reservar?dentista=<id>`). El asistente ya conserva el dentista al elegir servicio.
   - **«Dr.» o «Dra.»:** el modelo no guarda el género. Lo resuelve un mapa fijo por id o slug en el frontend, para la demo, o se omite el tratamiento. *Queda al constructor.*
   - Si la foto falla, se muestran las iniciales, como hoy.
6. **Testimonios** (`noche`):
   - Una cita grande en Fraunces cursiva y una foto en arco invertido.
   - Botones anterior y siguiente de 48 px con `aria-label`. El cambio se anuncia con `aria-live="polite"`.
   - **Sin avance automático.**
   - Usa los 3 testimonios de hoy y agrega 2 más.
7. **Preguntas frecuentes** (crema):
   - Un acordeón con `<details>` y estas 7 preguntas y respuestas:
     - **¿Necesito crear una cuenta para agendar?** No. Dejas tu nombre, correo y teléfono, y te llega un enlace para cambiar o cancelar la cita.
     - **¿Hasta cuándo puedo cambiar o cancelar?** Hasta 24 horas antes, desde el enlace del correo.
     - **¿Cuánto cuesta la primera visita?** La valoración general cuesta ₡15 000 e incluye el plan de tratamiento con precios. *El monto sale del servicio «Valoración general».*
     - **¿Aceptan seguros o pago con tarjeta?** Aceptamos tarjeta, SINPE Móvil y efectivo. No trabajamos directo con aseguradoras, pero te damos la factura para el reembolso.
     - **¿Atienden a niños?** Sí, desde los 6 años, en valoración, limpieza y sellantes.
     - **¿Qué hago si tengo una urgencia?** Escríbenos por WhatsApp: cada día guardamos espacios para urgencias.
     - **¿Dónde puedo estacionar?** Hay parqueo público a media cuadra; te sellamos el tiquete.
   - A la izquierda, «¿No está tu duda?» con el botón de WhatsApp.
   - Todas las respuestas son de la clínica ficticia.
8. **Visítanos** (`arena-suave`):
   - A la izquierda, en una lista `dl`:
     - **Dirección:** «Barrio Escalante, San José» con una referencia («a dos cuadras del parque Francia»).
     - **Horario:** lunes a viernes 8:00–12:00 y 13:00–17:00; sábado 8:00–12:00.
     - **Teléfono:** «2222-0000 (ficticio)» en texto, **sin enlace `tel:`**.
     - **Estado de hoy:** «Abierto ahora · cierra a las 5:00 p. m.», «Cerrado · abre a las 8:00 a. m.», etc.
   - Botones «Agendar cita» y «Cómo llegar». Este último abre Google Maps con las coordenadas en una pestaña nueva, con `rel="noopener"`.
   - A la derecha, el **mapa**: un `<iframe>` de OpenStreetMap (`openstreetmap.org/export/embed.html`) con marcador.
     - Usa `loading="lazy"` y un `title`.
     - Detrás lleva un fondo del color de la sección para que no salte.
     - Apunta al **parque Francia**, un lugar público, y no a un edificio: la clínica no existe.
9. **Llamado final** (`noche`):
   - El texto usa la primera hora libre real: «Hay una hora libre **hoy a las 3:15 p. m.** ¿Es tuya?».
   - Si no hay ninguna: «Reserva tu próxima cita en un minuto».
   - Lleva el botón coral.
10. **Pie** (`noche-profunda`):
    - Logo, enlaces a las anclas y «Acceso del personal» (`/panel/login`).
    - La nota «Clínica ficticia, proyecto de portafolio · fotos generadas con IA».

**Horario.** Es una constante del frontend (`HORARIO_CLINICA`), porque el horario de la clínica no está en la base; el de los dentistas sí, pero es otra cosa.

**«Abierto ahora».** Se calcula en el navegador con la hora de `America/Costa_Rica` y se recalcula cada minuto.

## 6. Tarjeta de reserva del hero

**Contenido** (maqueta «B · Editorial nocturna»):

- El rótulo «RESERVA EN LÍNEA» y el título «¿Qué necesitas?».
- Un `<select>` de **Servicio** con etiqueta visible. Cada opción muestra «Nombre · N min · ₡precio».
  - Por defecto, el primer servicio de `/servicios/` (hoy, Valoración general).
- **Próximas horas libres:**
  - Hasta **4** botones.
  - Cada uno muestra el día relativo («Hoy · jueves 3», «Mañana · viernes 4», «Lunes 7») y la hora («3:15 p. m.»).
  - Al tocar uno, se navega a `/reservar?servicio=<id>&dentista=cualquiera&fecha=<AAAA-MM-DD>&inicio=<ISO>`. El asistente abre directamente en «Tus datos»: ese comportamiento ya existe, porque el estado vive en la URL.
- **«Ver más días»:** lleva a `/reservar?servicio=<id>&dentista=cualquiera&paso=hora`.
- **«Con cualquier especialista disponible»:** el texto aclara que no se eligió dentista.

**Estados**

- **Cargando:** 4 filas esqueleto del mismo alto, para que nada salte.
- **Sin horas en 14 días:** «No quedan horas para este servicio en las próximas dos semanas» y el enlace al calendario.
- **Error:** «No pudimos cargar las horas» con el botón «Reintentar». El resto de la página sigue funcionando.

**«En vivo»**

- La consulta se refresca cada 60 s y al volver a la pestaña. TanStack Query ya lo hace al enfocar; se agrega `refetchInterval`.
- Si alguien toma la hora antes de confirmar, el flujo actual ya responde con 409 en «Tus datos» y devuelve a elegir hora.

**Animación.** Las filas entran escalonadas, 60 ms entre una y otra. Al pasar el cursor, la flecha se desliza 4 px.

## 7. Backend: próximas horas

**`GET /api/v1/disponibilidad/proximas/?servicio=<id>&cantidad=<n>[&dentista=<id>]`**

- **Permiso:** público (`PublicoMixin`, *throttle* «publico»).
- **Validación:**
  - `servicio` es obligatorio. Si no existe o está inactivo, 404, igual que `/disponibilidad/`.
  - `cantidad` es opcional, entre 1 y 8, con 4 por defecto. Fuera de ese rango, 400 con el formato de error de la app (`detalle` y `campos`).
  - `dentista` es opcional. Si no existe, la lista sale vacía, como hoy.
- **Respuesta:** `{"horas": [{"inicio", "fin", "dentistas"}]}`, en orden cronológico, con el mismo `HoraLibreSerializer`.
- **Selector:** `proximas_horas(servicio, cantidad, dentista=None) -> list[HoraLibre]` en `citas/selectors.py`.
  - Recorre desde hoy hasta **14 días** (`DIAS_PROXIMAS = 14`) con `_calcular()`, por tramos (por ejemplo de 7 días) para hacer pocas consultas.
  - Se detiene al juntar `cantidad`.
  - Respeta las mismas reglas: 2 h de anticipación mínima, horario, citas, bloqueos y servicio activo.

## 8. WhatsApp y teléfono

- **Enlace:** `https://wa.me/<numero>?text=<mensaje>`.
  - Mensaje: «Hola, Sonrisa Viva. Quisiera consultar sobre una cita.».
  - El número sale de `VITE_WHATSAPP_NUMERO`.
- **Si la variable no está definida** (la opción por defecto de la demo), el enlace es `https://wa.me/?text=<mensaje>`. WhatsApp abre con el mensaje escrito y deja elegir el contacto. Así la demo funciona sin escribirle a nadie.
- **Dónde aparece:**
  - flotante abajo a la derecha en escritorio, de 60 px, con `aria-label`;
  - en la barra inferior del teléfono;
  - en Preguntas frecuentes;
  - siempre se abre en una pestaña nueva.
- **No aparece** en `/reservar` ni en el panel.
- **Barra inferior del teléfono:** solo en `/` y por debajo de `md`. Respeta `env(safe-area-inset-bottom)`, y la página reserva su alto al final para que no tape el pie.
- **Teléfono:** no hay enlaces `tel:` a números inventados.

## 9. Fotos de demostración

- **Las genera Claude con el ChatGPT de Marco**, abierto en Chrome. Antes de cada descarga, Marco la confirma.
- **Estilo común:** fotografía editorial, luz natural cálida, paleta crema, azul tinta y toques coral, sin texto ni logos, personas adultas diversas.
- **Lista:**

| Archivo | Dónde va | Proporción |
|---|---|---|
| `fotos/hero-consultorio` | Hero (arco) | 4:3 |
| `fotos/tratamientos` | Tratamientos | 4:5 |
| `fotos/testimonio` | Testimonios | 1:1 |
| `equipo/laura-vargas`, `andres-mora`, `valeria-castro`, `diego-quesada` | Especialistas (ya los espera la semilla: `/equipo/<slug>.jpg`) | 3:4 |

- **Formato:** **JPG**, de 1600 px o menos y de 200 kB o menos cada una, con `width` y `height` explícitos.
  - El hero usa `fetchpriority="high"`; las demás, `loading="lazy"`.
  - El `alt` describe la escena.
  - Con JPG, la semilla y la base de producción no cambian, porque ya apuntan a `/equipo/<slug>.jpg`.
- **Mientras no estén las fotos:** marcadores con el mismo tamaño y forma de arco. La issue de fotos se hace cuando Marco pueda estar presente; no bloquea a las demás.

## 10. Animaciones

Solo CSS, sin dependencias nuevas, todas detrás de `prefers-reduced-motion: no-preference`:

- **Hero:** entrada escalonada, que reutiliza `animar-entrada`.
- **Tarjeta:** las filas de horas, como en §6.
- **Secciones:** `Revelar` al entrar en pantalla, como hoy.
- **Encabezado:** se compacta al bajar.
- **Enlaces:** subrayado al pasar el cursor.
- **Acordeón:** el «+» gira.
- **Testimonios:** fundido de 250 ms.
- **WhatsApp flotante:** aparece tras 600 ms.
- **Duraciones:** 150–400 ms, con la curva `--ease-sv`.

## 11. Pruebas

- **pytest** de `proximas/`:
  - orden cronológico;
  - respeta `cantidad`;
  - corta a los 14 días;
  - respeta las 2 h de anticipación;
  - excluye bloqueos y citas;
  - servicio inactivo, 404;
  - `cantidad=0` y `cantidad=9`, 400.
- **Vitest:**
  - **Tarjeta:**
    - los cuatro estados;
    - el `href` de cada hora;
    - el cambio de servicio vuelve a pedir;
    - «Hoy» y «Mañana» con la zona de Costa Rica.
  - **Horario:** abierto, cerrado, almuerzo y sábado.
  - **Enlace de WhatsApp:** con número y sin número.
  - **Filtro de tratamientos.**
  - **Carrusel:** botones y `aria-live`.
  - **Encabezado móvil:** «Agendar» visible.
  - **Barra inferior:** solo en `/`.
- **Playwright:** la E2E de reserva empieza tocando la primera hora del hero y termina en la confirmación. Las otras dos E2E siguen igual.
- **Capturas del README:** se vuelven a generar al final con `scripts/capturas.mjs`.

## 12. Entrega

Una issue por pieza, cada una con su rama y su PR, con CI en verde.

**Producción nunca queda a medias.** `main` se despliega sola en Vercel. Por eso, la portada nueva se arma en una ruta de vista previa, **`/v4`**:

- no está enlazada desde ningún lado;
- lleva `<meta name="robots" content="noindex">`;
- ya usa `tema-publico`.

`/` sigue mostrando la v3 hasta el PR de cambio, que hace tres cosas: apunta `/` a la portada nueva, pone `tema-publico` en las demás rutas del paciente y borra la v3 y la ruta `/v4`. El cambio de fuentes también va en ese PR, para que el panel no cambie antes de tiempo.

El plan decide el orden; uno razonable:

1. Endpoint `proximas/`.
2. Ruta `/v4`, tokens `tema-publico`, variables del botón, encabezado, pie, barra móvil y WhatsApp.
3. Tarjeta del hero.
4. Tratamientos, Primera visita y Especialistas.
5. Testimonios, Preguntas, Visítanos y llamado final.
6. Cambio: `/` pasa a la v4, el tema llega a las rutas del paciente, se cambian las fuentes, se borra la v3 y la E2E empieza desde el hero.
7. Fotos (cuando Marco esté; puede ir antes o después del 6).
8. README y capturas.

## 13. Queda al constructor

- Los nombres de componentes y archivos dentro de `features/landing/`.
- Cómo resolver «Dr.» o «Dra.».
- Los tramos exactos del selector.
- Los textos de los esqueletos y de los `alt`.
- El color exacto del foco, siempre que cumpla 3:1 o más.
- Si el mapa lleva un botón para cargarlo o se carga solo con `loading="lazy"`.
