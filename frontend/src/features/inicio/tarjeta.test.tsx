import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { colones } from "../../shared/lib/formato";
import { renderEn } from "../../test/render";
import { HORAS_PROXIMAS, servidor } from "../../test/servidor";
import { enlaceHora, enlaceMasDias } from "./dias";

const tarjeta = async () => screen.findByRole("region", { name: "Reserva en línea" });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T10:00:00-06:00")); // jueves
});
afterEach(() => {
  vi.useRealTimers();
});

describe("Tarjeta de reserva del hero", () => {
  it("elige el primer servicio y muestra las 4 próximas horas con su enlace", async () => {
    renderEn("/v4");
    const t = await tarjeta();
    const horas = await within(t).findAllByRole("link", { name: /^Reservar .* a las / });
    expect(within(t).getByLabelText("Servicio")).toHaveDisplayValue(
      `Valoración general · 30 min · ${colones(15000)}`,
    );
    expect(horas.map((a) => a.getAttribute("aria-label"))).toEqual([
      "Reservar Hoy · jueves 3 a las 3:15 p. m.",
      "Reservar Hoy · jueves 3 a las 4:00 p. m.",
      "Reservar Mañana · viernes 4 a las 8:30 a. m.",
      "Reservar Mañana · viernes 4 a las 9:15 a. m.",
    ]);
    expect(horas[0]).toHaveAttribute("href", enlaceHora(11, HORAS_PROXIMAS[0].inicio));
    expect(within(t).getByRole("link", { name: "Ver más días" })).toHaveAttribute(
      "href",
      enlaceMasDias(11),
    );
  });

  it("al cambiar de servicio vuelve a pedir las horas de ese servicio", async () => {
    const pedidos: string[] = [];
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", ({ request }) => {
        pedidos.push(new URL(request.url).searchParams.get("servicio")!);
        return HttpResponse.json({ horas: HORAS_PROXIMAS });
      }),
    );
    renderEn("/v4");
    const t = await tarjeta();
    await within(t).findAllByRole("link", { name: /^Reservar / });
    await userEvent.selectOptions(within(t).getByLabelText("Servicio"), "12");
    await waitFor(() => expect(pedidos).toContain("12"));
    expect(pedidos[0]).toBe("11");
    expect(
      (await within(t).findAllByRole("link", { name: /^Reservar / }))[0].getAttribute("href"),
    ).toContain("servicio=12");
  });

  it("mientras cargan los servicios no pide horas sin servicio y muestra el esqueleto", async () => {
    const pedidos: string[] = [];
    servidor.use(
      http.get("/api/v1/servicios/", async () => {
        await delay("infinite");
        return HttpResponse.json([]);
      }),
      http.get("/api/v1/disponibilidad/proximas/", ({ request }) => {
        pedidos.push(request.url);
        return HttpResponse.json({ horas: [] });
      }),
    );
    renderEn("/v4");
    const t = await tarjeta();
    expect(within(t).getByTestId("horas")).toHaveAttribute("aria-busy", "true");
    await new Promise((r) => setTimeout(r, 50));
    expect(pedidos).toEqual([]);
  });

  it("sin servicios publicados lo dice", async () => {
    servidor.use(http.get("/api/v1/servicios/", () => HttpResponse.json([])));
    renderEn("/v4");
    const t = await tarjeta();
    expect(await within(t).findByText("Pronto publicaremos los servicios")).toBeInTheDocument();
  });

  it("sin horas en dos semanas lo dice y ofrece el calendario", async () => {
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () => HttpResponse.json({ horas: [] })),
    );
    renderEn("/v4");
    const t = await tarjeta();
    expect(
      await within(t).findByText("No quedan horas para este servicio en las próximas dos semanas"),
    ).toBeInTheDocument();
    expect(within(t).getByRole("link", { name: "Ver más días" })).toBeInTheDocument();
  });

  it("si falla, avisa y «Reintentar» vuelve a pedir", async () => {
    let fallar = true;
    servidor.use(
      http.get("/api/v1/disponibilidad/proximas/", () =>
        fallar
          ? HttpResponse.json({ detalle: "x", campos: {} }, { status: 500 })
          : HttpResponse.json({ horas: HORAS_PROXIMAS }),
      ),
    );
    renderEn("/v4");
    const t = await tarjeta();
    expect(await within(t).findByText("No pudimos cargar las horas")).toBeInTheDocument();
    fallar = false;
    await userEvent.click(within(t).getByRole("button", { name: "Reintentar" }));
    expect(await within(t).findAllByRole("link", { name: /^Reservar / })).toHaveLength(4);
  });

  it("el hero muestra el precio de la valoración más barata", async () => {
    renderEn("/v4");
    const hero = document.getElementById("inicio")!;
    // colones() usa un espacio fino que el normalizador de Testing Library cambia: se compara el texto tal cual.
    await waitFor(() =>
      expect(hero.querySelector("dl")?.textContent).toContain(`${colones(15000)}`),
    );
    expect(within(hero).getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
