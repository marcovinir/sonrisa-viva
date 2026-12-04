import type { ReactNode } from "react";
import { Revelar } from "../../../shared/ui/Revelar";

/** Rótulo en versalitas sobre un título: terracota sobre crema, coral sobre noche. */
export function Rotulo({ children, claro = false }: { children: ReactNode; claro?: boolean }) {
  return (
    <Revelar
      as="span"
      className={`block text-[13px] font-semibold tracking-[3px] ${claro ? "text-coral" : "text-terracota"}`}
    >
      {children}
    </Revelar>
  );
}

/** Título de sección en Fraunces. Usa <em> para el énfasis en cursiva. */
export function TituloSeccion({
  id,
  children,
  claro = false,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  claro?: boolean;
  className?: string;
}) {
  return (
    <Revelar
      as="h2"
      id={id}
      className={`m-0 font-titulo text-[36px] leading-[1.06] font-normal tracking-[-0.5px] md:text-[56px] md:tracking-[-1px] ${claro ? "text-crema [&_em]:text-coral-claro" : "text-noche"} ${className}`}
    >
      {children}
    </Revelar>
  );
}
