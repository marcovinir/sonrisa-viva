import { describe, expect, it } from "vitest";
import { diaRelativo, enlaceHora, enlaceMasDias } from "./dias";

const jueves10am = new Date("2026-12-03T10:00:00-06:00");

describe("diaRelativo", () => {
  it.each([
    ["2026-12-03T15:15:00-06:00", "Hoy · jueves 3"],
    ["2026-12-04T08:30:00-06:00", "Mañana · viernes 4"],
    ["2026-12-07T08:00:00-06:00", "Lunes 7"],
  ])("%s → %s", (inicio, texto) => {
    expect(diaRelativo(inicio, jueves10am)).toBe(texto);
  });

  it("cerca de la medianoche de Costa Rica, el día siguiente sigue siendo «Mañana»", () => {
    const casiMedianoche = new Date("2026-12-03T23:50:00-06:00"); // ya es 4 en UTC
    expect(diaRelativo("2026-12-04T08:00:00-06:00", casiMedianoche)).toBe("Mañana · viernes 4");
  });

  it("acepta inicios en UTC", () => {
    expect(diaRelativo("2026-12-03T21:15:00Z", jueves10am)).toBe("Hoy · jueves 3");
  });
});

describe("enlaceHora", () => {
  it("lleva a «Tus datos» con cualquier especialista", () => {
    expect(enlaceHora(12, "2026-12-03T15:15:00-06:00")).toBe(
      "/reservar?servicio=12&dentista=cualquiera&fecha=2026-12-03&inicio=2026-12-03T15%3A15%3A00-06%3A00",
    );
  });

  it("la fecha es la del día en Costa Rica aunque en UTC ya sea el día siguiente", () => {
    // 17:30 en Costa Rica = 23:30 UTC; 18:30 en CR = 00:30 UTC del 4.
    const url = new URL(enlaceHora(12, "2026-12-04T00:30:00Z"), "http://x");
    expect(url.searchParams.get("fecha")).toBe("2026-12-03");
    expect(url.searchParams.get("inicio")).toBe("2026-12-04T00:30:00Z");
  });
});

describe("enlaceMasDias", () => {
  it("abre el calendario del servicio con cualquier especialista", () => {
    expect(enlaceMasDias(12)).toBe("/reservar?servicio=12&dentista=cualquiera&paso=hora");
  });
});
