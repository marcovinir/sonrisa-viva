import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { colones } from "../../shared/lib/formato";
import { renderEn } from "../../test/render";
import { servidor } from "../../test/servidor";
import { diaEnFrase } from "./dias";
import { PREGUNTAS } from "./preguntas";

const seccion = (id: string) => document.getElementById(id)!;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T10:00:00-06:00")); // jueves, abierto
});
afterEach(() => {
  vi.useRealTimers();
});

describe("Testimonios", () => {
  const region = async () => {
    const titulo = await screen.findByRole("heading", { name: "Lo que dicen nuestros pacientes" });
    return titulo.closest("section")!;
  };
  const citaVisible = (s: HTMLElement) => s.querySelector("blockquote")!.textContent;

  it("cambia con los botones, da la vuelta y lo anuncia", async () => {
    renderEn("/v4");
    const s = await region();
    const vivo = s.querySelector('[aria-live="polite"]')!;
    expect(vivo).not.toBeNull();
    const primera = citaVisible(s);
    expect(within(s).getByText("1 de 5")).toBeInTheDocument();
    await userEvent.click(within(s).getByRole("button", { name: "Testimonio siguiente" }));
    expect(citaVisible(s)).not.toBe(primera);
    expect(within(s).getByText("2 de 5")).toBeInTheDocument();
    await userEvent.click(within(s).getByRole("button", { name: "Testimonio anterior" }));
    await userEvent.click(within(s).getByRole("button", { name: "Testimonio anterior" }));
    expect(within(s).getByText("5 de 5")).toBeInTheDocument();
  });

  it("no avanza solo", async () => {
    vi.useRealTimers();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderEn("/v4");
    const s = await region();
    const primera = citaVisible(s);
    vi.advanceTimersByTime(10_000);
    expect(citaVisible(s)).toBe(primera);
  });
});

describe("Preguntas frecuentes", () => {
  it("son las 7 del spec, en acordeón", async () => {
    renderEn("/v4");
    const s = seccion("preguntas");
    await within(s).findByText(PREGUNTAS[0].pregunta);
    expect(PREGUNTAS).toHaveLength(7);
    const resumenes = [...s.querySelectorAll("details > summary")].map((x) =>
      x.textContent?.replace(/\+$/, ""),
    );
    expect(resumenes).toEqual(PREGUNTAS.map((p) => p.pregunta));
    expect(
      within(s).getByText(/Hasta 24 horas antes, desde el enlace del correo/),
    ).toBeInTheDocument();
  });

  it("el precio de la primera visita sale del servicio «Valoración general»", async () => {
    renderEn("/v4");
    const s = seccion("preguntas");
    await waitFor(() =>
      expect(s.textContent).toContain(
        `La valoración general cuesta ${colones(15000)} e incluye el plan de tratamiento con precios.`,
      ),
    );
  });

  it("ofrece WhatsApp para otras dudas", async () => {
    renderEn("/v4");
    const s = seccion("preguntas");
    const wa = await within(s).findByRole("link", { name: "Escribir por WhatsApp" });
    expect(wa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
    expect(wa.getAttribute("rel")).toContain("noopener");
  });
});

describe("Visítanos", () => {
  it("tiene dirección, horario, teléfono ficticio sin enlace y el estado de hoy", async () => {
    renderEn("/v4");
    const s = seccion("visitanos");
    await within(s).findByRole("heading", { level: 2 });
    const dl = s.querySelector("dl")!;
    const terminos = [...dl.querySelectorAll("dt")].map((d) => d.textContent);
    expect(terminos).toEqual(["Dirección", "Horario", "Teléfono", "Hoy"]);
    expect(dl.textContent).toContain("2222-0000 (ficticio)");
    expect(dl.textContent).toContain("Abierto hoy hasta las 5:00 p. m.");
    expect(s.querySelector('a[href^="tel:"]')).toBeNull();
  });

  it("el mapa es de OpenStreetMap, perezoso y con título; «Cómo llegar» abre aparte", async () => {
    renderEn("/v4");
    const s = seccion("visitanos");
    const mapa = await within(s).findByTitle("Mapa de la ubicación de Sonrisa Viva");
    expect(mapa.tagName).toBe("IFRAME");
    expect(mapa).toHaveAttribute("loading", "lazy");
    expect(mapa.getAttribute("src")).toMatch(
      /^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?/,
    );
    const llegar = within(s).getByRole("link", { name: "Cómo llegar" });
    expect(llegar).toHaveAttribute("target", "_blank");
    expect(llegar.getAttribute("rel")).toContain("noopener");
  });
});

describe("Llamado final", () => {
  const llamado = async () =>
    (await screen.findByRole("heading", { name: /hora libre|Reserva tu próxima cita/ })).closest(
      "section",
    )!;

  it("usa la primera hora libre real", async () => {
    renderEn("/v4");
    const s = await llamado();
    await waitFor(() =>
      expect(s.textContent).toContain("Hay una hora libre hoy a las 3:15 p. m. ¿Es tuya?"),
    );
    expect(within(s).getByRole("link", { name: "Agendar cita" })).toHaveAttribute(
      "href",
      "/reservar",
    );
  });

  it("sin horas invita a reservar igual", async () => {
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () => HttpResponse.json({ horas: [] })),
    );
    renderEn("/v4");
    expect(
      await screen.findByRole("heading", { name: "Reserva tu próxima cita en un minuto" }),
    ).toBeInTheDocument();
  });
});

describe("diaEnFrase", () => {
  const ahora = new Date("2026-12-03T10:00:00-06:00");
  it.each([
    ["2026-12-03T15:15:00-06:00", "hoy"],
    ["2026-12-04T08:30:00-06:00", "mañana"],
    ["2026-12-07T08:00:00-06:00", "el lunes 7"],
  ])("%s → %s", (inicio, texto) => {
    expect(diaEnFrase(inicio, ahora)).toBe(texto);
  });
});
