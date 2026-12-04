import { enlaceWhatsApp } from "../whatsapp";
import { IconoWhatsApp } from "./Iconos";

/** Botón flotante de WhatsApp en escritorio (en el teléfono está en la barra inferior). */
export function WhatsAppFlotante() {
  return (
    <a
      href={enlaceWhatsApp()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      title="Escríbenos por WhatsApp"
      className="animar-in fixed right-8 bottom-8 z-30 hidden size-[60px] items-center justify-center rounded-full bg-[#25D366] shadow-[0_14px_28px_-12px_rgba(0,0,0,.45)] transition-transform duration-300 motion-safe:hover:-translate-y-1 md:flex"
      style={{ ["--retraso" as string]: "600ms" }}
    >
      <IconoWhatsApp tamano={30} color="#14213D" />
    </a>
  );
}
