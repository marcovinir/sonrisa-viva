import { expect, test } from "@playwright/test";

test("reserva completa desde la hora del hero", async ({ page }) => {
  const correo = `e2e+${Date.now()}@sonrisaviva.test`;
  await page.goto("/");

  // La tarjeta del hero: elegir el servicio y tocar la primera hora libre real.
  const tarjeta = page.getByRole("region", { name: "Reserva en línea" });
  const select = tarjeta.getByLabel("Servicio");
  const limpieza = await select
    .locator("option", { hasText: "Limpieza dental" })
    .getAttribute("value");
  await select.selectOption(limpieza!);
  const hora = tarjeta.getByRole("link", { name: /^Reservar .* a las / }).first();
  await expect(hora).toHaveAttribute("href", new RegExp(`servicio=${limpieza}&`));
  await hora.click();

  // Abre directo en «Tus datos».
  await expect(page).toHaveURL(/\/reservar\?servicio=.*&dentista=cualquiera&fecha=.*&inicio=/);
  await page.getByLabel("Nombre").fill("Prueba");
  await page.getByLabel("Apellidos").fill("Extremo a Extremo");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Teléfono").fill("8888-8888");
  await page.getByRole("button", { name: "Confirmar la cita" }).click();

  await expect(page).toHaveURL(/\/reservar\/confirmada/);
  await expect(page.getByRole("heading", { name: "¡Listo, Prueba! Te esperamos." })).toBeVisible();
  await expect(page.getByText(correo)).toBeVisible();
});
