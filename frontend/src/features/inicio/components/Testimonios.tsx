import { useState } from "react";
import { FotoArco } from "./FotoArco";
import { Rotulo, TituloSeccion } from "./Titulos";

const TESTIMONIOS = [
  {
    texto: "Reservé desde el celular en un minuto y me atendieron a la hora exacta.",
    autor: "Andrea M.",
    servicio: "Limpieza dental",
  },
  {
    texto: "Me explicaron todo antes de empezar y el precio fue el que me dijeron.",
    autor: "Carlos R.",
    servicio: "Resina",
  },
  {
    texto: "Por fin perdí el miedo al dentista. El trato es otra cosa.",
    autor: "Mariela S.",
    servicio: "Endodoncia",
  },
  {
    texto: "Mi hijo salió feliz de su primera limpieza. Tienen una paciencia enorme.",
    autor: "Jorge A.",
    servicio: "Sellantes",
  },
  {
    texto: "El blanqueamiento quedó natural y me dieron indicaciones claras para cuidarlo.",
    autor: "Daniela V.",
    servicio: "Blanqueamiento",
  },
];

/** Calificación de 5 estrellas (todas las reseñas de la demo son 5/5). */
function Estrellas() {
  return (
    <span role="img" aria-label="Calificación: 5 de 5" className="flex gap-0.5 text-coral">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg
          key={i}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  );
}

const BOTON =
  "flex size-12 items-center justify-center rounded-full border-[1.5px] border-piedra text-lg text-crema transition-colors hover:bg-crema/10";

export function Testimonios() {
  const [i, setI] = useState(0);
  const total = TESTIMONIOS.length;
  const t = TESTIMONIOS[i];
  const mover = (paso: number) => setI((actual) => (actual + paso + total) % total);

  return (
    <section aria-labelledby="testimonios-t" className="sobre-noche bg-noche text-crema">
      <div className="mx-auto grid max-w-[1312px] items-center gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-2 lg:gap-20 lg:px-16">
        <div>
          <Rotulo claro>LO QUE DICEN</Rotulo>
          <TituloSeccion id="testimonios-t" claro className="sr-only">
            Lo que dicen nuestros pacientes
          </TituloSeccion>
          <div aria-live="polite" className="min-h-[260px] md:min-h-[300px]">
            <figure key={i} className="animar-fundido m-0 mt-6">
              <blockquote className="m-0 font-titulo text-[30px] leading-[1.2] italic md:text-[44px]">
                {`«${t.texto}»`}
              </blockquote>
              <figcaption className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-piedra">
                {`${t.autor} · ${t.servicio}`}
                <Estrellas />
              </figcaption>
            </figure>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              aria-label="Testimonio anterior"
              onClick={() => mover(-1)}
              className={BOTON}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Testimonio siguiente"
              onClick={() => mover(1)}
              className={BOTON}
            >
              <span aria-hidden="true">→</span>
            </button>
            <span className="ml-2 text-sm text-piedra">{`${i + 1} de ${total}`}</span>
          </div>
        </div>
        <FotoArco
          src="/fotos/testimonio.jpg"
          alt="Paciente sonriendo al salir de la clínica"
          ancho={900}
          alto={900}
          tono="oscuro"
          className="rounded-tr-[200px] rounded-tl-md rounded-b-md"
        />
      </div>
    </section>
  );
}
