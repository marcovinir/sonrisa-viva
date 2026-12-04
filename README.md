# Sonrisa Viva 🦷

**Demo en vivo: [sonrisa.marcovinir.dev](https://sonrisa.marcovinir.dev)**

Sitio de una **clínica dental ficticia** hecho como proyecto de portafolio:

- **Para pacientes:** una web donde se conoce la clínica y se **agenda una cita con disponibilidad real**, sin crear cuenta. Llega un correo con un enlace para cambiarla o cancelarla.
- **Para el personal:** un **panel propio en `/panel`** con agenda semanal, citas, servicios, dentistas, usuarios y reportes, con permisos por rol (admin y dentista).

![Página principal](docs/capturas/landing.png)

## Pruébalo

| Rol | Correo | Contraseña |
|---|---|---|
| Admin (todo el panel) | `admin@sonrisaviva.test` | `Demo-Sonrisa-2026` |
| Dentista (su agenda y sus citas) | `laura.vargas@sonrisaviva.test` | `Demo-Sonrisa-2026` |

- Entra en [sonrisa.marcovinir.dev/panel](https://sonrisa.marcovinir.dev/panel).
- Para reservar como paciente, usa [/reservar](https://sonrisa.marcovinir.dev/reservar) con un correo tuyo y te llegará la confirmación con el enlace de gestión.
- **Los datos se reinician los lunes y jueves**: cámbialos sin miedo.

## Capturas

| Reserva (día y hora) | Agenda de la dentista |
|---|---|
| ![Paso de día y hora de la reserva](docs/capturas/reserva.png) | ![Agenda semanal con citas y bloqueos](docs/capturas/panel-agenda.png) |
| **Citas (admin)** | **Reportes** |
| ![Lista de citas con filtros](docs/capturas/panel-citas.png) | ![Indicadores y gráficos de reportes](docs/capturas/panel-reportes.png) |

<p align="center"><img src="docs/capturas/landing-movil.png" alt="Página principal en el teléfono" width="300"></p>

## Qué hace

**Web pública**
- Landing de una sola página: inicio, quiénes somos, servicios con ilustración y precio, equipo, testimonios y contacto.
- **Reserva en 4 pasos:** servicio → dentista (o «cualquiera disponible») → día y hora → datos.
  - Solo se ofrecen horas en las que la cita **cabe completa** dentro del horario del dentista, sin chocar con otras citas ni con bloqueos.
  - Se puede reservar desde 2 horas hasta 60 días antes.
- **Gestión por enlace:** el correo de confirmación trae un enlace privado para reprogramar o cancelar hasta 24 horas antes, sin cuenta.
- **Correos con la identidad de la clínica:**
  - Versión HTML y texto plano.
  - `.ics` adjunto para el calendario.
  - Indicaciones por servicio («Antes de tu cita…»).

**Panel `/panel`**
- Login propio, activación de cuenta por correo y recuperación de contraseña.
- **Agenda semanal:**
  - Almuerzo y fuera de horario sombreados, bloqueos rayados y la línea «Ahora».
  - Detalle de cada cita, con notas internas y asistencia («Asistió» / «No asistió») una vez que la cita terminó.
- **Citas**, con filtros que viven en la URL (se pueden compartir y sobreviven a recargar).
- **Servicios y categorías**, **dentistas** (perfil, servicios, horario semanal y bloqueos) y **usuarios** (alta por invitación, desactivar o reactivar).
- **Reportes** con indicadores y gráficos accesibles: tablas para lectores de pantalla y paleta validada para daltonismo.
- Accesos por **permiso**, no por nombre de rol: el dentista solo ve su agenda y sus citas.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite + TypeScript, Tailwind CSS v4, React Router 7, TanStack Query, React Hook Form + Zod, Recharts |
| Backend | Django 5.2 + Django REST Framework (sesión con cookies + CSRF) |
| Base de datos | PostgreSQL (Supabase en producción), modelo en 3FN |
| Correo | SMTP de Resend |
| Pruebas | pytest, Vitest + Testing Library + MSW, Playwright (E2E) |
| Despliegue | Vercel (dos proyectos) + Supabase + GitHub Actions |

## Arquitectura

```
 Navegador (SPA React)  ──HTTPS──▶  Vercel: proyecto frontend (estáticos)
        │  /api/*  (rewrite: mismo origen para el navegador)
        ▼
 Vercel: proyecto backend (Django + DRF, función Python)
        │  ORM de Django
        ▼
 Supabase Postgres (pooler)             Resend (SMTP)
```

Es un modelo **cliente-servidor en capas**. El frontend solo presenta y valida la forma de los datos; **todas las reglas de negocio viven en el backend**.

En el backend cada app (`cuentas`, `clinica`, `citas`, `reportes`) se separa en:

- **modelos:** tablas y restricciones de la base;
- **selectores:** solo consultas;
- **servicios:** reglas de negocio;
- **serializadores:** validación y JSON;
- **vistas delgadas:** reciben la petición, revisan permisos y llaman a un servicio.

## Decisiones técnicas

- **Mismo origen en lugar de CORS.** El frontend reenvía `/api/*` al backend con un *rewrite* de Vercel. Para el navegador todo es un solo dominio, así que la sesión de Django viaja en cookies `HttpOnly` con CSRF, sin tokens en `localStorage`. En producción `CSRF_TRUSTED_ORIGINS` es obligatoria: si falta, el backend no arranca, en vez de dar un 403 silencioso.
- **3FN con instantáneas históricas.** `cita.fin` y `cita.precio_colones` parecen derivables del servicio, pero son la foto del momento de la reserva: si mañana cambia la duración o el precio, las citas ya agendadas no cambian.
- **Concurrencia en dos capas.**
  - **Cita contra cita:** una `ExclusionConstraint` de PostgreSQL (`cita_sin_traslape`, con `btree_gist`) impide dos citas del mismo dentista con rangos cruzados, aunque lleguen al mismo tiempo. El perdedor recibe 409 «Esa hora acaba de ocuparse».
  - **Cita contra bloqueo:** `bloquear_agenda()` hace `SELECT … FOR UPDATE` sobre el dentista. Así, una reserva y un bloqueo simultáneos se ordenan y la segunda ve a la primera.
  - Las dos están probadas con dos hilos y transacciones reales.
- **Permisos por código.** Roles y permisos son tablas (`rol`, `permiso`, `rol_permiso`). El frontend y el backend preguntan por permisos (`citas.ver_todas`, `reportes.ver`…), no por nombres de rol, así que agregar un rol «recepción» no toca el código.
- **Serverless con Supabase:**
  - **Pooler en modo transacción**, sin sentencias preparadas (`prepare_threshold=None`).
  - **Límite de intentos de login en una caché en la base**, para que valga entre instancias.
  - **Migraciones desde un workflow manual**, nunca al arrancar.
- **Datos de ejemplo vivos.** Un workflow corre `sembrar --reiniciar` dos veces por semana: deja la demo limpia, con 6 meses de historial y 2 semanas de citas futuras, y evita que Supabase gratis se pause.
- **Accesibilidad.**
  - Objetivos táctiles de 44 px o más y foco visible con contraste de 3:1 o más.
  - Animaciones solo con `prefers-reduced-motion: no-preference`.
  - Diálogos nativos (`<dialog>`), pestañas con flechas y tablas `sr-only` en los gráficos.
- **Carga por sección.** Cada sección del panel se carga con `React.lazy`. La web pública no descarga el panel ni Recharts: 132 kB en lugar de 313 kB (gzip).

## Pruebas

| Suite | Cantidad | Comando |
|---|---|---|
| Backend (pytest) | 199 | `pytest -q` en `backend/` |
| Frontend (Vitest) | 161 | `npm test` en `frontend/` |
| E2E (Playwright) | 3: reserva completa, login con recarga de ruta, permisos de la dentista | `npm run e2e` en `frontend/` |

CI (GitHub Actions) corre las tres en cada PR, junto con `ruff`, `oxlint`, Prettier, el build y `manage.py check --deploy` con los settings de producción. `main` está protegida: todo entra por PR.

## Desarrollo local

Requiere Python 3.12, Node 24 y PostgreSQL (sin Docker).

```bash
# Backend
cd backend
py -3.12 -m venv .venv
.venv/Scripts/python -m pip install -r requirements-dev.txt
cp .env.example .env            # ajusta DATABASE_URL si hace falta
.venv/Scripts/python manage.py migrate
.venv/Scripts/python manage.py sembrar
.venv/Scripts/python -X utf8 manage.py runserver 8000   # -X utf8: en Windows, para que los correos de consola con «₡» no fallen

# Frontend (otra terminal)
cd frontend
npm install
npm run dev                     # reenvía /api a http://localhost:8000
```

En local los correos se imprimen en la consola del backend.

## Limitaciones conocidas

- **La clínica es ficticia:** los datos, los dentistas y los testimonios son de ejemplo.
- **Sin cuenta de paciente:** la gestión de la cita es solo por el enlace del correo.
- **Supabase gratis se pausa tras ~7 días sin uso.** El resembrado de lunes y jueves lo evita; si se detuviera, hay que reactivar el proyecto en Supabase.
- **Arranque en frío:** la primera petición tras un rato sin uso puede tardar un par de segundos (función serverless).

## Documentación

- [Diseño](docs/superpowers/specs/2026-11-19-sonrisa-viva-design.md)
- [Mockups v3](https://claude.ai/artifact/6ok1WwMMhQtc7DVAstBLS6)
- Planes de implementación:
  - [1 — Cimientos](docs/superpowers/plans/2026-11-19-plan-1-cimientos.md)
  - [2 — Backend de negocio](docs/superpowers/plans/2026-11-19-plan-2-backend-negocio.md)
  - [3 — Frontend público](docs/superpowers/plans/2026-11-19-plan-3-frontend-publico.md)
  - [4 — Panel](docs/superpowers/plans/2026-11-20-plan-4-panel.md)
  - [5 — Despliegue](docs/superpowers/plans/2026-11-20-plan-5-despliegue.md)
- Hoja de ruta: [issue #1](https://github.com/marcovinir/sonrisa-viva/issues/1)
