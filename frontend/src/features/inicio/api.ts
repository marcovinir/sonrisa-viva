import { useQuery } from "@tanstack/react-query";
import { api } from "../../shared/api/cliente";
import type { HoraLibre } from "../reserva/api";

/** Las próximas horas libres del servicio (con cualquier especialista), refrescadas cada minuto. */
export function useProximasHoras(servicioId: number | null, cantidad = 4) {
  return useQuery({
    queryKey: ["proximas", servicioId, cantidad],
    enabled: servicioId !== null,
    queryFn: () =>
      api<{ horas: HoraLibre[] }>("/disponibilidad/proximas/", {
        query: { servicio: servicioId, cantidad },
      }),
    select: (r) => r.horas,
    refetchInterval: 60_000,
    // Al volver a la pestaña, siempre: las horas pueden haberse tomado o quedado en el pasado.
    refetchOnWindowFocus: "always",
  });
}
