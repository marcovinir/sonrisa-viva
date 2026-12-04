import { useState } from "react";
import { Link } from "react-router";
import { useDentistas, type Dentista } from "../../../shared/api/catalogo";
import { BotonEnlace } from "../../../shared/ui/Boton";
import { Revelar } from "../../../shared/ui/Revelar";
import { tratamiento } from "../tratamiento";
import { Rotulo, TituloSeccion } from "./Titulos";

const ARCO = "aspect-[3/4] w-full rounded-t-[160px] rounded-b-md";

const nombreCompleto = (d: Dentista) =>
  [tratamiento(d.nombre), d.nombre, d.apellidos].filter(Boolean).join(" ");

function Retrato({ dentista }: { dentista: Dentista }) {
  const [fallo, setFallo] = useState(!dentista.foto_url);
  const alt = `Retrato de ${nombreCompleto(dentista)}`;
  if (fallo) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${ARCO} flex items-center justify-center bg-[linear-gradient(160deg,#EDE3D6_0%,#D9CDBE_100%)] font-titulo text-6xl text-terracota`}
      >
        {`${dentista.nombre[0] ?? ""}${dentista.apellidos[0] ?? ""}`.toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={dentista.foto_url}
      alt={alt}
      width={600}
      height={800}
      loading="lazy"
      onError={() => setFallo(true)}
      className={`${ARCO} object-cover`}
    />
  );
}

export function Especialistas() {
  const { data } = useDentistas();
  return (
    <section id="especialistas" aria-labelledby="especialistas-t" className="bg-crema">
      <div className="mx-auto max-w-[1312px] px-4 py-20 md:px-8 md:py-28 lg:px-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <Rotulo>ESPECIALISTAS</Rotulo>
            <TituloSeccion id="especialistas-t">Las manos detrás de tu sonrisa.</TituloSeccion>
          </div>
          <BotonEnlace to="/reservar" variante="contorno" className="self-start md:self-auto">
            Reservar con alguien en particular
          </BotonEnlace>
        </div>
        <ul className="m-0 mt-12 grid list-none grid-cols-2 gap-x-4 gap-y-10 p-0 md:mt-14 md:gap-7 lg:grid-cols-4">
          {data?.map((d, i) => {
            const nombre = nombreCompleto(d);
            return (
              <Revelar as="li" key={d.id} retraso={i * 80} className="group">
                <div className="overflow-hidden rounded-t-[160px] rounded-b-md">
                  <div className="transition-transform duration-500 ease-(--ease-sv) motion-safe:group-hover:scale-[1.03]">
                    <Retrato dentista={d} />
                  </div>
                </div>
                <h3 className="m-0 mt-4 font-titulo text-xl font-semibold md:text-[26px]">
                  {nombre}
                </h3>
                <p className="m-0 mt-1 text-[15px] text-gris-calido">{d.especialidad}</p>
                <Link
                  to={`/reservar?dentista=${d.id}`}
                  aria-label={`Ver las horas de ${nombre}`}
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-terracota"
                >
                  Ver sus horas <span aria-hidden="true">→</span>
                </Link>
              </Revelar>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
