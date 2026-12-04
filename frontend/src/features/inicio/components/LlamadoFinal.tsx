import { useServicios } from "../../../shared/api/catalogo";
import { hora } from "../../../shared/lib/formato";
import { BotonEnlace } from "../../../shared/ui/Boton";
import { Revelar } from "../../../shared/ui/Revelar";
import { useProximasHoras } from "../api";
import { diaEnFrase } from "../dias";
import { useAhora } from "../useAhora";

/** Cierre con la primera hora libre real (misma consulta que la tarjeta del hero: sin pedido extra). */
export function LlamadoFinal() {
  const servicios = useServicios();
  const { data } = useProximasHoras(servicios.data?.[0]?.id ?? null);
  const primera = data?.[0];
  const ahora = useAhora();

  return (
    <section aria-labelledby="llamado-t" className="sobre-noche bg-noche text-crema">
      <div className="mx-auto flex max-w-[1312px] flex-col items-start gap-8 px-4 py-20 md:px-8 md:py-24 lg:flex-row lg:items-center lg:justify-between lg:px-16">
        <Revelar
          as="h2"
          id="llamado-t"
          className="m-0 max-w-[820px] font-titulo text-[36px] leading-[1.06] font-normal md:text-[60px]"
        >
          {primera ? (
            <>
              Hay una hora libre{" "}
              <em className="text-coral-claro">{`${diaEnFrase(primera.inicio, ahora)} a las ${hora(primera.inicio)}`}</em>{" "}
              ¿Es tuya?
            </>
          ) : (
            "Reserva tu próxima cita en un minuto"
          )}
        </Revelar>
        <BotonEnlace to="/reservar" tamano="lg" className="shrink-0">
          Agendar cita
        </BotonEnlace>
      </div>
    </section>
  );
}
