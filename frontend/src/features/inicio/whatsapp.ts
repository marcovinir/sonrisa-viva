export const MENSAJE_WHATSAPP = "Hola, Sonrisa Viva. Quisiera consultar sobre una cita.";

/**
 * Enlace de WhatsApp con el mensaje ya escrito. Sin número (la demo), WhatsApp deja elegir
 * el contacto: así la clínica ficticia nunca le escribe a una persona real.
 */
export function enlaceWhatsApp(
  numero: string | undefined = import.meta.env.VITE_WHATSAPP_NUMERO,
): string {
  const texto = encodeURIComponent(MENSAJE_WHATSAPP);
  const limpio = (numero ?? "").replace(/\D/g, "");
  return limpio ? `https://wa.me/${limpio}?text=${texto}` : `https://wa.me/?text=${texto}`;
}
