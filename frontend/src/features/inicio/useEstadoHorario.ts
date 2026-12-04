import { useEffect, useState } from "react";
import { estadoHorario } from "./horario";

/** Estado del horario de la clínica, recalculado cada minuto. */
export function useEstadoHorario() {
  const [estado, setEstado] = useState(() => estadoHorario(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setEstado(estadoHorario(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return estado;
}
