import { expect, test } from "@playwright/test";

// Regresiones de diseño que jsdom no ve (necesitan un navegador real que calcule el layout).

test("la portada no se desborda en un teléfono de 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("region", { name: "Reserva en línea" })
    .getByRole("link", { name: /^Reservar .* a las / })
    .first()
    .waitFor();
  const { scroll, ancho } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    ancho: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(ancho);
});

test("en la reserva cada hora cabe en una sola línea", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/reservar");
  await page.getByRole("button", { name: "Elegir Limpieza dental" }).click();
  await page.getByText("Cualquiera disponible").click();
  await page.locator("button[data-dia]").first().waitFor();
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.locator("button[data-dia]:not([aria-disabled])").first().click();
  const horas = page.locator('[role="group"] button').filter({ hasText: /\d:\d\d [ap]\. m\./ });
  await horas.first().waitFor();
  const lineas = await horas.evaluateAll((botones) =>
    botones.map((b) => {
      const rango = document.createRange();
      rango.selectNodeContents(b);
      // Una línea de texto = un solo renglón de rectángulos a la misma altura.
      return new Set([...rango.getClientRects()].map((r) => Math.round(r.top))).size;
    }),
  );
  expect(lineas.length).toBeGreaterThan(0);
  expect(Math.max(...lineas)).toBe(1);
});
