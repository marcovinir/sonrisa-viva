// Capturas del README: `node scripts/capturas.mjs` (por defecto contra producción).
// Usa los usuarios de demostración del seed y deja los PNG en docs/capturas/.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const URL_BASE = process.env.E2E_URL ?? "https://sonrisa.marcovinir.dev";
const CLAVE = process.env.SEMILLA_ADMIN_PASSWORD ?? "Demo-Sonrisa-2026";
const DESTINO = new URL("../../docs/capturas/", import.meta.url);
await mkdir(DESTINO, { recursive: true });

const navegador = await chromium.launch();
const contexto = (viewport) =>
  navegador.newContext({
    viewport,
    reducedMotion: "reduce",
    locale: "es-CR",
    timezoneId: "America/Costa_Rica",
  });
const guardar = async (pagina, nombre, opciones = {}) => {
  // Sin esto, la foto puede salir con las fuentes de respaldo.
  await pagina.evaluate(() => document.fonts.ready);
  return pagina.screenshot({
    path: new URL(nombre, DESTINO).pathname.replace(/^\/([A-Z]:)/, "$1"),
    ...opciones,
  });
};

async function entrar(pagina, correo, ruta) {
  await pagina.goto(`${URL_BASE}/panel/login?siguiente=${encodeURIComponent(ruta)}`);
  await pagina.getByLabel("Correo").fill(correo);
  await pagina.getByLabel("Contraseña", { exact: true }).fill(CLAVE);
  await pagina.getByRole("button", { name: "Entrar" }).click();
  await pagina.waitForURL(`**${ruta}`);
  await pagina.waitForLoadState("networkidle");
}

// Landing en escritorio y en teléfono.
{
  const c = await contexto({ width: 1440, height: 900 });
  const p = await c.newPage();
  await p.goto(URL_BASE);
  await p.waitForLoadState("networkidle");
  await guardar(p, "landing.png");
  await c.close();
}
{
  const c = await contexto({ width: 390, height: 844 });
  const p = await c.newPage();
  await p.goto(URL_BASE);
  await p.waitForLoadState("networkidle");
  await guardar(p, "landing-movil.png");
  await c.close();
}

// Reserva: servicio → cualquier dentista → primer día con horas.
{
  const c = await contexto({ width: 1440, height: 900 });
  const p = await c.newPage();
  await p.goto(`${URL_BASE}/reservar`);
  await p.getByRole("button", { name: "Elegir Limpieza dental" }).click();
  await p.getByText("Cualquiera disponible").click();
  await p.locator("button[data-dia]").first().waitFor();
  await p.waitForLoadState("networkidle");
  await p.locator("button[data-dia]:not([aria-disabled])").first().click();
  await p
    .getByRole("button", { name: /\d:\d\d [ap]\. m\./ })
    .first()
    .waitFor();
  await guardar(p, "reserva.png");
  await c.close();
}

// Panel: la agenda de una dentista y, como admin, citas y reportes.
{
  const c = await contexto({ width: 1440, height: 1000 });
  const p = await c.newPage();
  await entrar(p, "laura.vargas@sonrisaviva.test", "/panel/agenda");
  await guardar(p, "panel-agenda.png");
  await c.close();
}
{
  const c = await contexto({ width: 1440, height: 1000 });
  const p = await c.newPage();
  await entrar(p, "admin@sonrisaviva.test", "/panel/citas");
  await guardar(p, "panel-citas.png");
  await p.goto(`${URL_BASE}/panel/reportes`);
  await p.waitForLoadState("networkidle");
  await p.locator(".recharts-surface").first().waitFor();
  await guardar(p, "panel-reportes.png");
  await c.close();
}

await navegador.close();
console.log("Capturas en", DESTINO.pathname);
