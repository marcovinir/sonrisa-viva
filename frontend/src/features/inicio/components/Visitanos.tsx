import { BotonEnlace } from "../../../shared/ui/Boton";
import { useEstadoHorario } from "../useEstadoHorario";
import { Rotulo, TituloSeccion } from "./Titulos";

// Parque Francia, Barrio Escalante (OpenStreetMap). Un lugar público: la clínica no existe.
const LAT = 9.93457;
const LON = -84.06554;
const MAPA =
  "https://www.openstreetmap.org/export/embed.html?" +
  new URLSearchParams({
    bbox: [LON - 0.006, LAT - 0.004, LON + 0.006, LAT + 0.004].map((n) => n.toFixed(5)).join(","),
    layer: "mapnik",
    marker: `${LAT},${LON}`,
  }).toString();
const COMO_LLEGAR = `https://www.google.com/maps/search/?api=1&query=${LAT},${LON}`;

export function Visitanos() {
  const { abierto, texto } = useEstadoHorario();
  return (
    <section id="visitanos" aria-labelledby="visitanos-t" className="bg-arena-suave">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
        <div className="flex flex-col gap-7 px-4 py-20 md:px-8 md:py-28 lg:px-16">
          <Rotulo>VISÍTANOS</Rotulo>
          <TituloSeccion id="visitanos-t">
            Barrio Escalante, a dos cuadras del parque Francia.
          </TituloSeccion>
          <dl className="m-0 grid grid-cols-[110px_minmax(0,1fr)] gap-x-5 gap-y-3.5 text-base md:grid-cols-[140px_minmax(0,1fr)]">
            <dt className="font-bold">Dirección</dt>
            <dd className="m-0 text-gris-calido">Barrio Escalante, San José</dd>
            <dt className="font-bold">Horario</dt>
            <dd className="m-0 text-gris-calido">
              Lunes a viernes 8:00–12:00 y 13:00–17:00
              <br />
              Sábado 8:00–12:00
            </dd>
            <dt className="font-bold">Teléfono</dt>
            <dd className="m-0 text-gris-calido">2222-0000 (ficticio)</dd>
            <dt className="font-bold">Hoy</dt>
            <dd className={`m-0 font-semibold ${abierto ? "text-[#14532D]" : "text-gris-calido"}`}>
              {texto}
            </dd>
          </dl>
          <div className="flex flex-wrap gap-3">
            <BotonEnlace to="/reservar">Agendar cita</BotonEnlace>
            <a
              href={COMO_LLEGAR}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-md border-[1.5px] border-noche px-6 font-semibold text-noche no-underline transition-colors hover:bg-noche hover:text-crema"
            >
              Cómo llegar
            </a>
          </div>
        </div>
        <div className="relative min-h-[360px] bg-linea md:min-h-[480px] lg:min-h-[620px]">
          <iframe
            title="Mapa de la ubicación de Sonrisa Viva"
            src={MAPA}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 size-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
