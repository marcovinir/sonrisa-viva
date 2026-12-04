import { BotonEnlace } from "../../../shared/ui/Boton";
import { enlaceWhatsApp } from "../whatsapp";
import { IconoWhatsApp } from "./Iconos";

/** Barra fija abajo en el teléfono: reservar siempre a mano y WhatsApp al lado. */
export function BarraMovil() {
  return (
    <nav
      aria-label="Acciones rápidas"
      className="sobre-noche fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-crema/20 bg-noche px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <BotonEnlace to="/reservar" tamano="lg" className="flex-1">
        Agendar cita
      </BotonEnlace>
      <a
        href={enlaceWhatsApp()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="flex size-[52px] shrink-0 items-center justify-center rounded-md bg-[#25D366]"
      >
        <IconoWhatsApp tamano={26} color="#14213D" />
      </a>
    </nav>
  );
}
