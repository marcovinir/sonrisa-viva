import { NOMBRES_DIA, partesCR } from "../../shared/lib/formato";

type Bloque = [inicio: string, fin: string];

/** Horario de atención de la clínica por día de la semana (0 = domingo), en hora de Costa Rica. */
export const HORARIO_CLINICA: Record<number, Bloque[]> = {
  0: [],
  1: [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  2: [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  3: [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  4: [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  5: [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  6: [["08:00", "12:00"]],
};

const minutos = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** «las 8:00 a. m.», «la 1:00 p. m.» */
const lasHoras = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = h % 12 || 12;
  const texto = `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`;
  return `${h12 === 1 ? "la" : "las"} ${texto}`;
};
const aLas = (hhmm: string) => `a ${lasHoras(hhmm)}`;

/** Si la clínica está abierta en este momento y un texto corto para mostrarlo. */
export function estadoHorario(ahora: Date): { abierto: boolean; texto: string } {
  const p = partesCR(ahora);
  const ya = p.hora * 60 + p.minuto;
  const hoy = HORARIO_CLINICA[p.diaSemana];

  if (hoy.some(([ini, fin]) => minutos(ini) <= ya && ya < minutos(fin))) {
    const cierre = hoy[hoy.length - 1][1];
    return { abierto: true, texto: `Abierto hoy hasta ${lasHoras(cierre)}` };
  }

  const siguienteHoy = hoy.find(([ini]) => minutos(ini) > ya);
  if (siguienteHoy) {
    const almuerzo = hoy.some(([, fin]) => minutos(fin) <= ya);
    return {
      abierto: false,
      texto: almuerzo
        ? `Cerrado por almuerzo · abre ${aLas(siguienteHoy[0])}`
        : `Abre hoy ${aLas(siguienteHoy[0])}`,
    };
  }

  for (let n = 1; n <= 7; n++) {
    const dia = (p.diaSemana + n) % 7;
    const bloques = HORARIO_CLINICA[dia];
    if (bloques.length) {
      const cuando = n === 1 ? "mañana" : `el ${NOMBRES_DIA[dia]}`;
      return { abierto: false, texto: `Abre ${cuando} ${aLas(bloques[0][0])}` };
    }
  }
  return { abierto: false, texto: "Cerrado" };
}
