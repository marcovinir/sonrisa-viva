import { estadoHorario } from "./horario";
import { useAhora } from "./useAhora";

/** Estado del horario de la clínica, recalculado cada minuto. */
export function useEstadoHorario() {
  return estadoHorario(useAhora());
}
