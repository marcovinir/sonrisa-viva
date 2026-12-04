import { useEffect } from "react";
import { BarraMovil } from "../components/BarraMovil";
import { Encabezado } from "../components/Encabezado";
import { Especialistas } from "../components/Especialistas";
import { Hero } from "../components/Hero";
import { Pie } from "../components/Pie";
import { PrimeraVisita } from "../components/PrimeraVisita";
import { Tratamientos } from "../components/Tratamientos";
import { WhatsAppFlotante } from "../components/WhatsAppFlotante";

/** Pide a los buscadores no indexar mientras la portada v4 vive en /v4. */
function useNoIndexar(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [activo]);
}

export function InicioPage({ vistaPrevia = false }: { vistaPrevia?: boolean }) {
  useNoIndexar(vistaPrevia);
  useEffect(() => {
    document.title = "Sonrisa Viva · Clínica dental en San José";
  }, []);

  return (
    <div className="tema-publico min-h-screen pb-[88px] md:pb-0">
      <Encabezado />
      <main>
        <Hero />
        <Tratamientos />
        <PrimeraVisita />
        <Especialistas />
        <section id="preguntas" aria-label="Preguntas frecuentes" />
        <section id="visitanos" aria-label="Visítanos" />
      </main>
      <Pie />
      <BarraMovil />
      <WhatsAppFlotante />
    </div>
  );
}
