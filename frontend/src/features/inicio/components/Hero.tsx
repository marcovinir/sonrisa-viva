import { useState, type CSSProperties } from "react";
import { useServicios } from "../../../shared/api/catalogo";
import { colones } from "../../../shared/lib/formato";
import { TarjetaReserva } from "./TarjetaReserva";

const retraso = (ms: number) => ({ "--retraso": `${ms}ms` }) as CSSProperties;

/** Foto en arco; mientras no exista el archivo se ve un marcador del mismo tamaño. */
export function FotoArco({
  src,
  alt,
  ancho,
  alto,
  className = "",
  prioridad = false,
}: {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  className?: string;
  prioridad?: boolean;
}) {
  const [fallo, setFallo] = useState(false);
  if (fallo) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[repeating-linear-gradient(135deg,#22335A_0,#22335A_10px,#1B2A4B_10px,#1B2A4B_20px)] ${className}`}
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

export function Hero() {
  const { data } = useServicios();
  const minimo = data?.length ? Math.min(...data.map((s) => s.precio_colones)) : null;

  return (
    <section id="inicio" className="sobre-noche bg-noche text-crema">
      <div className="mx-auto grid max-w-[1312px] gap-10 px-4 pt-8 md:px-8 md:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(400px,0.85fr)] lg:gap-12 xl:gap-16 lg:px-16">
        <div className="flex flex-col gap-5 md:gap-7">
          <span className="animar-entrada text-xs font-semibold tracking-[2.5px] text-coral md:text-[13px] md:tracking-[3px]">
            ODONTOLOGÍA SIN PRISA · SAN JOSÉ
          </span>
          <h1
            className="animar-entrada m-0 font-titulo text-[42px] leading-[1.04] font-normal tracking-[-0.5px] md:text-[72px] md:tracking-[-2px] xl:text-[88px]"
            style={retraso(80)}
          >
            Una sonrisa <em className="font-semibold text-coral-claro">bien cuidada</em> empieza con
            una hora que te sirva.
          </h1>
          <p
            className="animar-entrada m-0 max-w-[560px] text-base leading-relaxed text-[#D6CCBF] md:text-[19px]"
            style={retraso(160)}
          >
            Cuatro especialistas, citas puntuales y precios publicados. Reserva en un minuto, sin
            crear cuenta.
          </p>
          <div className="animar-entrada hidden max-w-[420px] lg:block" style={retraso(240)}>
            <FotoArco
              src="/fotos/hero-consultorio.jpg"
              alt="Consultorio luminoso con sillón dental junto a un ventanal"
              ancho={840}
              alto={500}
              prioridad
              className="rounded-t-[140px] rounded-b-md"
            />
          </div>
        </div>
        <div className="animar-entrada self-start" style={retraso(200)}>
          <TarjetaReserva />
        </div>
      </div>
      <dl className="mx-auto m-0 grid max-w-[1312px] grid-cols-3 gap-4 px-4 py-6 text-[13px] text-piedra md:mt-14 md:flex md:gap-14 md:border-t md:border-crema/15 md:px-8 md:py-7 md:text-[15px] lg:px-16">
        <div className="flex flex-col-reverse md:flex-row md:items-baseline md:gap-2">
          <dt>en 320 reseñas</dt>
          <dd className="m-0 font-titulo text-[22px] font-semibold text-crema md:text-[26px]">
            4,9
          </dd>
        </div>
        <div className="flex flex-col-reverse md:flex-row md:items-baseline md:gap-2">
          <dt>en Barrio Escalante</dt>
          <dd className="m-0 font-titulo text-[22px] font-semibold text-crema md:text-[26px]">
            12 años
          </dd>
        </div>
        <div className="flex flex-col-reverse md:flex-row md:items-baseline md:gap-2">
          <dt>valoración con plan y precio</dt>
          <dd className="m-0 font-titulo text-[22px] font-semibold text-crema md:text-[26px]">
            {minimo !== null ? colones(minimo) : "—"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
