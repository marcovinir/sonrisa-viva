import { useState } from "react";

const MARCADOR = {
  oscuro: "bg-[repeating-linear-gradient(135deg,#22335A_0,#22335A_10px,#1B2A4B_10px,#1B2A4B_20px)]",
  claro: "bg-[repeating-linear-gradient(135deg,#E4D8C8_0,#E4D8C8_10px,#EDE3D6_10px,#EDE3D6_20px)]",
};

/**
 * Foto de demostración. Mientras el archivo no exista (o si falla) se ve un marcador rayado del
 * mismo tamaño, para que la página no salte cuando lleguen las fotos.
 */
export function FotoArco({
  src,
  alt,
  ancho,
  alto,
  className = "",
  prioridad = false,
  tono = "claro",
}: {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  className?: string;
  prioridad?: boolean;
  tono?: "claro" | "oscuro";
}) {
  const [fallo, setFallo] = useState(false);
  if (fallo) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full ${MARCADOR[tono]} ${className}`}
        style={{ aspectRatio: `${ancho} / ${alto}` }}
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={ancho}
      height={alto}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : "auto"}
      onError={() => setFallo(true)}
      className={`h-auto w-full object-cover ${className}`}
    />
  );
}
