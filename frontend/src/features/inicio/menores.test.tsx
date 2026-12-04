/// <reference types="node" />
// Pulidos menores de la revisión final del plan 6 (issue #125).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderEn } from "../../test/render";
import { servidor } from "../../test/servidor";

const leer = (ruta: string) => readFileSync(resolve(process.cwd(), ruta), "utf8");
const tarjeta = () => screen.findByRole("region", { name: "Reserva en línea" });

afterEach(() => {
  vi.useRealTimers();
});

describe("«Hoy» y «Mañana» tras la medianoche", () => {
  it("la tarjeta y el llamado final se actualizan aunque las horas no cambien", async () => {
    vi.useFakeTimers({
      shouldAdvanceTime: true,
      toFake: ["Date", "setInterval", "clearInterval"],
    });
    vi.setSystemTime(new Date("2026-12-03T23:59:30-06:00")); // jueves, casi medianoche
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () =>
        HttpResponse.json({
          horas: [
            {
              inicio: "2026-12-04T08:30:00-06:00",
              fin: "2026-12-04T09:00:00-06:00",
              dentistas: [5],
            },
          ],
        }),
      ),
    );
    renderEn("/");
    const t = await tarjeta();
    expect(
      await within(t).findByRole("link", { name: "Reservar Mañana · viernes 4 a las 8:30 a. m." }),
    ).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });

    expect(
      await within(t).findByRole("link", { name: "Reservar Hoy · viernes 4 a las 8:30 a. m." }),
    ).toBeInTheDocument();
    expect(document.getElementById("llamado-t")).toHaveTextContent("hoy a las 8:30 a. m.");
  });
});

describe("esqueleto y movimiento", () => {
  it("el esqueleto usa variables y el tema le da tonos visibles sobre crema", () => {
    expect(leer("src/shared/ui/animaciones.css")).toMatch(
      /\.esqueleto\s*\{[^}]*var\(--esqueleto-a/,
    );
    expect(leer("src/shared/ui/tema.css")).toMatch(/--esqueleto-a:\s*var\(--color-linea\)/);
  });

  it("con «reducir movimiento» se apagan las transiciones en toda la app", () => {
    expect(leer("src/index.css")).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration:\s*0\.01ms !important/,
    );
  });

  it("el testimonio cambia con un fundido de 250 ms", async () => {
    renderEn("/");
    const titulo = await screen.findByRole("heading", { name: "Lo que dicen nuestros pacientes" });
    const seccion = titulo.closest("section")!;
    expect(seccion.querySelector("figure")).toHaveClass("animar-fundido");
    expect(leer("src/shared/ui/animaciones.css")).toMatch(/\.animar-fundido\s*\{[^}]*0\.25s/);
  });
});

describe("testimonios: calificación sin confundirse con el contador", () => {
  it("la calificación es una imagen con nombre y el pie no dice «5 de 5»", async () => {
    renderEn("/");
    const titulo = await screen.findByRole("heading", { name: "Lo que dicen nuestros pacientes" });
    const seccion = titulo.closest("section")!;
    expect(within(seccion).getByRole("img", { name: "Calificación: 5 de 5" })).toBeInTheDocument();
    expect(seccion.querySelector("figcaption")!.textContent).not.toContain("5 de 5");
    expect(within(seccion).getByText("1 de 5")).toBeInTheDocument();
  });
});

describe("encabezado", () => {
  it("los enlaces de la navegación y el logo miden 44 px o más de alto", async () => {
    renderEn("/");
    const header = await screen.findByRole("banner");
    const nav = within(header).getByRole("navigation", { name: "Principal" });
    for (const a of within(nav).getAllByRole("link")) expect(a).toHaveClass("min-h-11");
    expect(
      within(header).getByRole("link", { name: "Sonrisa Viva, clínica dental — inicio" }),
    ).toHaveClass("min-h-11");
  });

  it("con el menú cerrado, aria-controls no apunta a un id inexistente", async () => {
    renderEn("/");
    const header = await screen.findByRole("banner");
    const boton = within(header).getByRole("button", { name: "Abrir menú" });
    const id = boton.getAttribute("aria-controls");
    expect(id === null || document.getElementById(id) !== null).toBe(true);
  });
});
