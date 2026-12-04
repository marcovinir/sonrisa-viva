import { isoDia, NOMBRES_DIA, partesCR } from "../../shared/lib/formato";

const UN_DIA = 24 * 60 * 60 * 1000; // Costa Rica no tiene horario de verano.
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** «Hoy · jueves 3», «Mañana · viernes 4» o «Lunes 7», siempre con la fecha de Costa Rica. */
export function diaRelativo(inicio: string, ahora: Date = new Date()): string {
  const dia = isoDia(new Date(inicio));
  const p = partesCR(inicio);
  const nombre = `${NOMBRES_DIA[p.diaSemana]} ${p.dia}`;
  if (dia === isoDia(ahora)) return `Hoy · ${nombre}`;
  if (dia === isoDia(new Date(ahora.getTime() + UN_DIA))) return `Mañana · ${nombre}`;
  return mayuscula(nombre);
}

/** El día dentro de una frase: «hoy», «mañana» o «el lunes 7». */
export function diaEnFrase(inicio: string, ahora: Date = new Date()): string {
  const dia = diaRelativo(inicio, ahora);
  if (dia.startsWith("Hoy")) return "hoy";
  if (dia.startsWith("Mañana")) return "mañana";
  return `el ${dia.charAt(0).toLowerCase()}${dia.slice(1)}`;
}

/** Enlace que abre la reserva directo en «Tus datos» con esa hora y cualquier especialista. */
export function enlaceHora(servicioId: number, inicio: string): string {
  const params = new URLSearchParams({
    servicio: String(servicioId),
    dentista: "cualquiera",
    fecha: isoDia(new Date(inicio)),
    inicio,
  });
  return `/reservar?${params.toString()}`;
}

/** Enlace al calendario completo del servicio. */
export function enlaceMasDias(servicioId: number): string {
  return `/reservar?servicio=${servicioId}&dentista=cualquiera&paso=hora`;
}
