// El modelo no guarda el género de los dentistas: para la demo, un mapa fijo por nombre.
const TRATAMIENTOS: Record<string, "Dr." | "Dra."> = {
  Laura: "Dra.",
  Valeria: "Dra.",
  Andrés: "Dr.",
  Diego: "Dr.",
};

/** «Dr.», «Dra.» o nada si el nombre no está en el mapa. */
export function tratamiento(nombre: string): "Dr." | "Dra." | "" {
  return TRATAMIENTOS[nombre] ?? "";
}
