/** Burbuja de chat de WhatsApp (trazo). Decorativo: el enlace lleva su propio nombre. */
export function IconoWhatsApp({
  tamano = 24,
  color = "currentColor",
}: {
  tamano?: number;
  color?: string;
}) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 20z" />
      <path d="M9 10c.5 2 2 3.5 4 4l1.3-1.3 2 1-.5 1.8c-3.6.4-7.8-3.8-7.3-7.4l1.8-.5 1 2z" />
    </svg>
  );
}
