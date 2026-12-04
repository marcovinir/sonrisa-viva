/**
 * Preguntas frecuentes de la clínica ficticia (spec §5.7). La de la primera visita lleva el
 * precio real de «Valoración general»; las demás son texto fijo.
 */
export const PREGUNTAS: {
  pregunta: string;
  respuesta: (precioValoracion: string | null) => string;
}[] = [
  {
    pregunta: "¿Necesito crear una cuenta para agendar?",
    respuesta: () =>
      "No. Dejas tu nombre, correo y teléfono, y te llega un enlace para cambiar o cancelar la cita.",
  },
  {
    pregunta: "¿Hasta cuándo puedo cambiar o cancelar?",
    respuesta: () => "Hasta 24 horas antes, desde el enlace del correo.",
  },
  {
    pregunta: "¿Cuánto cuesta la primera visita?",
    respuesta: (precio) =>
      precio
        ? `La valoración general cuesta ${precio} e incluye el plan de tratamiento con precios.`
        : "La valoración general incluye el plan de tratamiento con precios.",
  },
  {
    pregunta: "¿Aceptan seguros o pago con tarjeta?",
    respuesta: () =>
      "Aceptamos tarjeta, SINPE Móvil y efectivo. No trabajamos directo con aseguradoras, pero te damos la factura para el reembolso.",
  },
  {
    pregunta: "¿Atienden a niños?",
    respuesta: () => "Sí, desde los 6 años, en valoración, limpieza y sellantes.",
  },
  {
    pregunta: "¿Qué hago si tengo una urgencia?",
    respuesta: () => "Escríbenos por WhatsApp: cada día guardamos espacios para urgencias.",
  },
  {
    pregunta: "¿Dónde puedo estacionar?",
    respuesta: () => "Hay parqueo público a media cuadra; te sellamos el tiquete.",
  },
];
