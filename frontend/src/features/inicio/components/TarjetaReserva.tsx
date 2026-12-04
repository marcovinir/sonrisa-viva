import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { useServicios } from "../../../shared/api/catalogo";
import { colones, hora } from "../../../shared/lib/formato";
import { useProximasHoras } from "../api";
import { diaRelativo, enlaceHora, enlaceMasDias } from "../dias";
import { useAhora } from "../useAhora";

const FILA = "flex min-h-14 items-center justify-between gap-3 border-t border-linea px-1";
const retraso = (ms: number) => ({ "--retraso": `${ms}ms` }) as CSSProperties;

function Esqueleto() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className={FILA} aria-hidden="true">
          <span className="esqueleto h-4 w-32 rounded" />
          <span className="esqueleto h-5 w-24 rounded" />
        </li>
      ))}
    </>
  );
}

/** Tarjeta del hero: servicio + las próximas horas libres reales, a un clic de «Tus datos». */
export function TarjetaReserva() {
  const servicios = useServicios();
  const [elegido, setElegido] = useState<number | null>(null);
  const servicioId = elegido ?? servicios.data?.[0]?.id ?? null;
  const horas = useProximasHoras(servicioId);
  // «Hoy» y «Mañana» cambian a medianoche aunque las horas sigan iguales.
  const ahora = useAhora();

  const sinServicios = servicios.isSuccess && servicios.data.length === 0;
  const cargando = servicios.isPending || (servicioId !== null && horas.isPending);
  // Si falla un refresco en segundo plano, se quedan las horas que ya había.
  const fallo = servicios.isError || (horas.isError && !horas.data);

  let contenido;
  if (sinServicios) {
    contenido = <li className="py-4 text-gris-calido">Pronto publicaremos los servicios</li>;
  } else if (fallo) {
    contenido = (
      <li className="flex flex-col items-start gap-3 py-4" role="alert">
        <span className="text-gris-calido">No pudimos cargar las horas</span>
        <button
          type="button"
          onClick={() => {
            if (servicios.isError) void servicios.refetch();
            else void horas.refetch();
          }}
          className="inline-flex min-h-11 items-center rounded-md border-[1.5px] border-noche px-5 font-semibold"
        >
          Reintentar
        </button>
      </li>
    );
  } else if (cargando || !horas.data) {
    contenido = <Esqueleto />;
  } else if (horas.data.length === 0) {
    contenido = (
      <li className="py-4 text-gris-calido">
        No quedan horas para este servicio en las próximas dos semanas
      </li>
    );
  } else {
    contenido = horas.data.map((h, i) => {
      const dia = diaRelativo(h.inicio, ahora);
      const [cuando, resto] = dia.split(" · ");
      return (
        <li key={h.inicio} className="animar-in" style={retraso(i * 60)}>
          <Link
            to={enlaceHora(servicioId!, h.inicio)}
            aria-label={`Reservar ${dia} a las ${hora(h.inicio)}`}
            className={`group ${FILA} text-noche no-underline transition-colors hover:bg-arena-suave/60`}
          >
            <span className="text-[15px] md:text-base">
              <strong>{cuando}</strong>
              {resto ? ` · ${resto}` : null}
            </span>
            <span className="flex shrink-0 items-center gap-2 font-titulo text-xl font-semibold whitespace-nowrap md:text-[22px]">
              {hora(h.inicio)}
              <span
                aria-hidden="true"
                className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </Link>
        </li>
      );
    });
  }

  return (
    <section
      aria-label="Reserva en línea"
      className="sobre-crema flex flex-col gap-5 rounded-lg bg-crema p-5 text-noche shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)] md:gap-6 md:p-9"
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold tracking-[2px] text-terracota">RESERVA EN LÍNEA</span>
        <h2 className="m-0 font-titulo text-[26px] font-semibold md:text-[34px]">
          ¿Qué necesitas?
        </h2>
      </div>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Servicio
        <select
          value={servicioId ?? ""}
          disabled={!servicios.data?.length}
          onChange={(e) => setElegido(Number(e.target.value))}
          className="min-h-[52px] w-full min-w-0 rounded-md border-[1.5px] border-noche bg-white px-3.5 text-base font-medium text-noche disabled:opacity-60"
        >
          {servicios.data?.map((s) => (
            <option key={s.id} value={s.id}>
              {`${s.nombre} · ${s.duracion_min} min · ${colones(s.precio_colones)}`}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-col">
        <span className="pb-2 text-sm font-semibold">Próximas horas libres</span>
        <ul
          data-testid="horas"
          aria-busy={cargando && !fallo}
          aria-live="polite"
          className="m-0 list-none border-b border-linea p-0"
        >
          {contenido}
        </ul>
      </div>
      {servicioId !== null ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
          <Link
            to={enlaceMasDias(servicioId)}
            className="inline-flex min-h-11 items-center font-semibold text-terracota"
          >
            Ver más días
          </Link>
          <span className="text-gris-calido">Con cualquier especialista disponible</span>
        </div>
      ) : null}
    </section>
  );
}
