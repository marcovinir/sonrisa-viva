import { Revelar } from "../../../shared/ui/Revelar";
import { Rotulo, TituloSeccion } from "./Titulos";

const PASOS = [
  {
    titulo: "Reservas en un minuto",
    texto: "Eliges servicio y hora. Te llega la confirmación con un enlace para cambiarla.",
  },
  {
    titulo: "Valoración con calma",
    texto: "Revisamos y te explicamos lo que vemos, con fotos y opciones.",
  },
  {
    titulo: "Plan y precio antes de empezar",
    texto: "Decides tú. El mismo especialista te acompaña hasta el final.",
  },
];

export function PrimeraVisita() {
  return (
    <section aria-labelledby="visita-t" className="bg-arena-suave">
      <div className="mx-auto max-w-[1312px] px-4 py-20 md:px-8 md:py-28 lg:px-16">
        <Rotulo>TU PRIMERA VISITA</Rotulo>
        <TituloSeccion id="visita-t" className="mt-4 max-w-[760px]">
          Tres pasos, sin letra pequeña.
        </TituloSeccion>
        <ol className="m-0 mt-12 grid list-none gap-10 p-0 md:mt-14 md:grid-cols-3 md:gap-12">
          {PASOS.map((p, i) => (
            <Revelar
              as="li"
              key={p.titulo}
              retraso={i * 90}
              className="border-t-2 border-noche pt-6"
            >
              <span
                aria-hidden="true"
                className="font-titulo text-[56px] text-terracota italic md:text-[64px]"
              >
                {i + 1}
              </span>
              <h3 className="m-0 mt-2 mb-2 font-titulo text-[26px] font-semibold md:text-[28px]">
                {p.titulo}
              </h3>
              <p className="m-0 text-base leading-relaxed text-gris-calido">{p.texto}</p>
            </Revelar>
          ))}
        </ol>
      </div>
    </section>
  );
}
