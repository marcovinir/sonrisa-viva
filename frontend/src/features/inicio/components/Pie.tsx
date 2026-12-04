import { Link } from "react-router";
import { SECCIONES } from "../secciones";
import { Marca } from "./Marca";

export function Pie() {
  return (
    <footer className="sobre-noche bg-noche-profunda text-piedra">
      <div className="mx-auto flex max-w-[1312px] flex-col gap-8 px-4 pt-12 pb-8 md:px-8 lg:flex-row lg:items-start lg:justify-between lg:px-16">
        <div className="flex flex-col gap-3">
          <span className="text-crema">
            <Marca />
          </span>
          <span className="text-sm">Clínica dental · Barrio Escalante, San José</span>
          <span className="text-sm">Lun a vie 8:00–17:00 · sábado 8:00–12:00</span>
        </div>
        <nav aria-label="Secciones" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {SECCIONES.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className="inline-flex min-h-11 items-center text-piedra no-underline hover:text-crema"
            >
              {s.texto}
            </a>
          ))}
          <Link
            to="/panel/login"
            className="inline-flex min-h-11 items-center text-piedra no-underline hover:text-crema"
          >
            Acceso del personal
          </Link>
        </nav>
      </div>
      <p className="mx-auto m-0 max-w-[1312px] border-t border-crema/10 px-4 pt-5 pb-7 text-[13px] md:px-8 lg:px-16">
        Clínica ficticia, proyecto de portafolio · fotos generadas con IA
      </p>
    </footer>
  );
}
