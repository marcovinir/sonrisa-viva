import { useEffect, useRef, useState } from "react";
import { BotonEnlace } from "../../../shared/ui/Boton";
import { useEstadoHorario } from "../useEstadoHorario";
import { SECCIONES } from "../secciones";
import { Marca } from "./Marca";

const SUBRAYADO =
  "bg-[linear-gradient(#E9967A,#E9967A)] bg-no-repeat [background-position:0_100%] [background-size:0_1.5px] pb-1 " +
  "transition-[background-size] duration-300 ease-(--ease-sv) group-hover/enlace:[background-size:100%_1.5px]";

function EstadoHorario({ className = "" }: { className?: string }) {
  const { abierto, texto } = useEstadoHorario();
  return (
    <span className={`items-center gap-2 text-sm text-piedra ${className}`}>
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${abierto ? "bg-[#4ADE80]" : "bg-piedra"}`}
      />
      {texto}
    </span>
  );
}

export function Encabezado() {
  const [abierto, setAbierto] = useState(false);
  const [compacto, setCompacto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const alScroll = () => setCompacto(window.scrollY > 24);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("keydown", alTeclado);
    return () => document.removeEventListener("keydown", alTeclado);
  }, [abierto]);

  return (
    <header
      data-compacto={compacto || undefined}
      className="group sobre-noche sticky top-0 z-30 border-b border-crema/15 bg-noche text-crema transition-shadow duration-300 data-compacto:shadow-[0_14px_30px_-18px_rgba(0,0,0,.6)]"
    >
      <div className="mx-auto flex max-w-[1312px] items-center justify-between gap-4 px-4 py-3 transition-[padding] duration-300 md:px-8 md:py-5 lg:px-16 group-data-compacto:md:py-3">
        <a
          href="#inicio"
          aria-label="Sonrisa Viva, clínica dental — inicio"
          className="inline-flex min-h-11 items-center text-crema no-underline"
        >
          <Marca />
        </a>
        <nav aria-label="Principal" className="hidden gap-9 text-[15px] lg:flex">
          {SECCIONES.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className="group/enlace inline-flex min-h-11 items-center text-crema no-underline"
            >
              <span className={SUBRAYADO}>{s.texto}</span>
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-5">
          <EstadoHorario className="hidden xl:inline-flex" />
          <BotonEnlace to="/reservar" className="max-md:hidden">
            Agendar cita
          </BotonEnlace>
          <BotonEnlace to="/reservar" className="px-4! md:hidden">
            Agendar
          </BotonEnlace>
          <button
            ref={boton}
            type="button"
            className="flex size-11 items-center justify-center rounded-md border-[1.5px] border-crema/35 lg:hidden"
            aria-expanded={abierto}
            aria-controls={abierto ? "menu-movil-v4" : undefined}
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setAbierto((a) => !a)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F6EFE6"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path
                d="M4 7h16"
                className={`origin-center transition-transform duration-300 ${abierto ? "translate-y-[5px] rotate-45" : ""}`}
              />
              <path
                d="M4 12h16"
                className={`transition-opacity duration-200 ${abierto ? "opacity-0" : ""}`}
              />
              <path
                d="M4 17h16"
                className={`origin-center transition-transform duration-300 ${abierto ? "-translate-y-[5px] -rotate-45" : ""}`}
              />
            </svg>
          </button>
        </div>
      </div>
      {abierto ? (
        <nav
          id="menu-movil-v4"
          aria-label="Menú"
          className="animar-in absolute inset-x-0 top-full flex flex-col border-b border-crema/15 bg-noche px-4 pt-2 pb-5 md:px-8 lg:hidden"
        >
          {SECCIONES.map((s, i) => (
            <a
              key={s.href}
              href={s.href}
              onClick={() => setAbierto(false)}
              className="animar-in flex min-h-12 items-center border-b border-crema/10 font-titulo text-[22px] text-crema no-underline"
              style={{ ["--retraso" as string]: `${i * 40}ms` }}
            >
              {s.texto}
            </a>
          ))}
          <EstadoHorario className="mt-4 inline-flex" />
        </nav>
      ) : null}
    </header>
  );
}
