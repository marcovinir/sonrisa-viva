import { useServicios } from "../../../shared/api/catalogo";
import { colones } from "../../../shared/lib/formato";
import { PREGUNTAS } from "../preguntas";
import { enlaceWhatsApp } from "../whatsapp";
import { IconoWhatsApp } from "./Iconos";
import { Rotulo, TituloSeccion } from "./Titulos";

export function Preguntas() {
  const { data } = useServicios();
  const valoracion = data?.find((s) => s.slug === "valoracion-general");
  const precio = valoracion ? colones(valoracion.precio_colones) : null;

  return (
    <section id="preguntas" aria-labelledby="preguntas-t" className="bg-crema">
      <div className="mx-auto grid max-w-[1312px] gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-20 lg:px-16">
        <div className="flex flex-col gap-5">
          <Rotulo>PREGUNTAS FRECUENTES</Rotulo>
          <TituloSeccion id="preguntas-t">Lo que nos preguntan antes de venir.</TituloSeccion>
          <p className="m-0 text-[17px] leading-relaxed text-gris-calido">
            ¿No está tu duda? Escríbenos por WhatsApp y te respondemos en horario de atención.
          </p>
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2.5 self-start rounded-md border-[1.5px] border-noche px-5 font-semibold text-noche no-underline transition-colors hover:bg-noche hover:text-crema"
          >
            <IconoWhatsApp tamano={20} />
            Escribir por WhatsApp
          </a>
        </div>
        <div className="border-b border-linea">
          {PREGUNTAS.map((p) => (
            <details key={p.pregunta} className="group border-t border-linea">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-semibold md:text-lg [&::-webkit-details-marker]:hidden">
                {p.pregunta}
                <span
                  aria-hidden="true"
                  className="font-titulo text-[28px] leading-none font-normal text-terracota transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="animar-in m-0 pb-5 text-base leading-relaxed text-gris-calido">
                {p.respuesta(precio)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
