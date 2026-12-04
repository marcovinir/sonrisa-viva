import { useEffect, useState } from "react";

/**
 * La hora actual, renovada cada minuto. Sirve para textos que dependen del reloj
 * («Hoy», «Mañana», «Abierto ahora») y deben cambiar aunque los datos no cambien.
 */
export function useAhora(cadaMs = 60_000): Date {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(new Date()), cadaMs);
    return () => window.clearInterval(id);
  }, [cadaMs]);
  return ahora;
}
