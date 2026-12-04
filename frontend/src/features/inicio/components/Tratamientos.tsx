import { useState } from "react";
import { Link } from "react-router";
import { useCategorias, useServicios } from "../../../shared/api/catalogo";
import { colones } from "../../../shared/lib/formato";
import { Chip } from "../../../shared/ui/Chip";
import { Revelar } from "../../../shared/ui/Revelar";
import { FotoArco } from "./FotoArco";
import { Rotulo, TituloSeccion } from "./Titulos";

const VISIBLES = 6;

export function Tratamientos() {
  const servicios = useServicios();
  const categorias = useCategorias();
  const [categoria, setCategoria] = useState<number | null>(null);
  const [todos, setTodos] = useState(false);

  const filtrados = (servicios.data ?? []).filter(
    (s) => categoria === null || s.categoria.id === categoria,
  );
  const visibles = todos ? filtrados : filtrados.slice(0, VISIBLES);

  return (
    <section id="tratamientos" aria-labelledby="tratamientos-t" className="bg-crema">
      <div className="mx-auto grid max-w-[1312px] gap-12 px-4 py-20 md:px-8 md:py-28 lg:px-16 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] xl:gap-20">
        <div className="flex flex-col gap-5">
          <Rotulo>TRATAMIENTOS</Rotulo>
          <TituloSeccion id="tratamientos-t">
            Precios publicados, <em>sin sorpresas</em>.
          </TituloSeccion>
          <p className="m-0 text-[17px] leading-relaxed text-gris-calido">
            El precio final lo confirma tu especialista en la valoración, antes de empezar.
          </p>
          <div className="mt-4 hidden xl:block">
            <FotoArco
              src="/fotos/tratamientos.jpg"
              alt="Manos de la dentista preparando el instrumental"
              ancho={760}
              alto={950}
              className="rounded-md"
            />
          </div>
        </div>
        <div>
          <div
            className="mb-5 flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar por categoría"
          >
            <Chip
              activo={categoria === null}
              onClick={() => {
                setCategoria(null);
                setTodos(false);
              }}
            >
              Todos
            </Chip>
            {categorias.data?.map((c) => (
              <Chip
                key={c.id}
                activo={categoria === c.id}
                onClick={() => {
                  setCategoria(c.id);
                  setTodos(false);
                }}
              >
                {c.nombre}
              </Chip>
            ))}
          </div>
          <ol className="m-0 list-none border-b border-linea p-0">
            {visibles.map((s, i) => (
              <Revelar
                as="li"
                key={s.id}
                retraso={i * 50}
                className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-linea py-6 md:grid-cols-[56px_minmax(0,1fr)_auto_auto] md:items-center md:gap-x-6"
              >
                <span aria-hidden="true" className="font-titulo text-xl text-terracota">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="m-0 font-titulo text-[22px] font-normal md:text-[26px]">
                    {s.nombre}
                  </h3>
                  {s.descripcion ? (
                    <p className="m-0 mt-1 text-[15px] text-gris-calido">{s.descripcion}</p>
                  ) : null}
                </div>
                <span className="col-start-2 text-[15px] whitespace-nowrap text-gris-calido md:col-start-auto">
                  {`${s.duracion_min} min · ${colones(s.precio_colones)}`}
                </span>
                <Link
                  to={`/reservar?servicio=${s.id}`}
                  aria-label={`Reservar ${s.nombre}`}
                  className="group col-start-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-terracota md:col-start-auto"
                >
                  Reservar
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </Revelar>
            ))}
          </ol>
          {!todos && filtrados.length > VISIBLES ? (
            <button
              type="button"
              onClick={() => setTodos(true)}
              className="mt-5 inline-flex min-h-11 items-center font-semibold text-terracota underline underline-offset-4"
            >
              {`Ver los ${filtrados.length} tratamientos`}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
