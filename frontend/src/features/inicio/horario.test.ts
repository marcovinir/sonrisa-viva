import { describe, expect, it } from "vitest";
import { estadoHorario } from "./horario";

// Diciembre de 2026: martes 1, viernes 4, sábado 5, domingo 6 (hora de Costa Rica).
const cr = (iso: string) => new Date(`${iso}-06:00`);

describe("estadoHorario", () => {
  it.each([
    ["2026-12-01T10:00", true, "Abierto hoy hasta las 5:00 p. m."],
    ["2026-12-01T12:30", false, "Cerrado por almuerzo · abre a la 1:00 p. m."],
    ["2026-12-01T17:30", false, "Abre mañana a las 8:00 a. m."],
    ["2026-12-01T07:00", false, "Abre hoy a las 8:00 a. m."],
    ["2026-12-04T18:00", false, "Abre mañana a las 8:00 a. m."],
    ["2026-12-05T10:00", true, "Abierto hoy hasta las 12:00 p. m."],
    ["2026-12-05T14:00", false, "Abre el lunes a las 8:00 a. m."],
    ["2026-12-06T10:00", false, "Abre mañana a las 8:00 a. m."],
  ])("%s → %s, «%s»", (iso, abierto, texto) => {
    expect(estadoHorario(cr(iso))).toEqual({ abierto, texto });
  });

  it("el cierre es exacto: a las 17:00 ya está cerrado", () => {
    expect(estadoHorario(cr("2026-12-01T17:00")).abierto).toBe(false);
  });

  it("usa la hora de Costa Rica aunque la fecha venga en otra zona", () => {
    // 16:30 UTC = 10:30 en Costa Rica.
    expect(estadoHorario(new Date("2026-12-01T16:30:00Z")).texto).toBe(
      "Abierto hoy hasta las 5:00 p. m.",
    );
  });
});
