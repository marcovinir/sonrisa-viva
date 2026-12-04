import { Outlet } from "react-router";

/** Las páginas del paciente (portada, reserva, confirmación, gestión y 404) usan el tema v4. */
export function TemaPublico() {
  return (
    <div className="tema-publico min-h-screen">
      <Outlet />
    </div>
  );
}
