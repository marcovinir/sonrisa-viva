/// <reference types="node" />
// Arreglos de la revisión final del plan 6: foco visible en la tarjeta, refresco al volver
// a la pestaña y horas que no desaparecen si falla un refresco en segundo plano.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { focusManager } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "../../app/providers";
import { crearQueryClient } from "../../app/queryClient";
import { rutas } from "../../app/router";
import { renderEn } from "../../test/render";
import { HORAS_PROXIMAS, servidor } from "../../test/servidor";

const tarjeta = () => screen.findByRole("region", { name: "Reserva en línea" });
const volverALaPestana = () =>
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T10:00:00-06:00"));
});
afterEach(() => {
  focusManager.setFocused(undefined);
  vi.useRealTimers();
});

describe("foco visible sobre crema dentro de una sección oscura", () => {
  const css = readFileSync(resolve(process.cwd(), "src/shared/ui/tema.css"), "utf8");

  it("tema.css pone el foco terracota en .sobre-crema y la regla gana a .sobre-noche", () => {
    const noche = css.indexOf(".tema-publico .sobre-noche :focus-visible");
    const crema = css.search(/\.tema-publico \.sobre-crema :focus-visible[^{]*\{[^}]*terracota/);
    expect(noche).toBeGreaterThan(-1);
    expect(crema).toBeGreaterThan(noche);
  });

  it("la tarjeta del hero es .sobre-crema", async () => {
    renderEn("/");
    expect(await tarjeta()).toHaveClass("sobre-crema");
  });

  it("el resumen oscuro de /reservar es .sobre-noche", async () => {
    renderEn("/reservar");
    const resumen = await screen.findByRole("complementary", { name: "Resumen de tu cita" });
    expect(resumen).toHaveClass("sobre-noche");
    expect(document.querySelector("details")).toHaveClass("sobre-noche");
  });
});

describe("refresco de las horas", () => {
  it("vuelve a pedir las horas al volver a la pestaña (con el cliente de producción)", async () => {
    let pedidos = 0;
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () => {
        pedidos += 1;
        return HttpResponse.json({ horas: HORAS_PROXIMAS });
      }),
    );
    const router = createMemoryRouter(rutas, { initialEntries: ["/"] });
    render(
      <Providers client={crearQueryClient()}>
        <RouterProvider router={router} />
      </Providers>,
    );
    const t = await tarjeta();
    await within(t).findAllByRole("link", { name: /^Reservar / });
    const antes = pedidos;
    volverALaPestana();
    await waitFor(() => expect(pedidos).toBe(antes + 1));
  });

  it("si un refresco falla, se quedan las horas que ya había", async () => {
    let fallar = false;
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () =>
        fallar
          ? HttpResponse.json({ detalle: "x", campos: {} }, { status: 500 })
          : HttpResponse.json({ horas: HORAS_PROXIMAS }),
      ),
    );
    renderEn("/");
    const t = await tarjeta();
    await within(t).findAllByRole("link", { name: /^Reservar / });
    fallar = true;
    volverALaPestana();
    // Deja pasar el refresco fallido.
    await new Promise((r) => setTimeout(r, 200));
    expect(within(t).queryByText("No pudimos cargar las horas")).toBeNull();
    expect(within(t).getAllByRole("link", { name: /^Reservar / })).toHaveLength(4);
  });
});
