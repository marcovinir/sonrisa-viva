import { createBrowserRouter } from "react-router";
import { GestionPage } from "../features/gestion-cita/pages/GestionPage";
import { InicioPage } from "../features/inicio/pages/InicioPage";
import { rutasPanel } from "../features/panel/rutas";
import { ConfirmadaPage } from "../features/reserva/pages/ConfirmadaPage";
import { ReservaPage } from "../features/reserva/pages/ReservaPage";
import { PaginaSimple } from "./paginas/PaginaSimple";
import { TemaPublico } from "./TemaPublico";

export const rutas = [
  {
    // Rutas del paciente: tema v4 («Editorial nocturna»). El panel queda fuera.
    element: <TemaPublico />,
    children: [
      { path: "/", element: <InicioPage /> },
      { path: "/reservar", element: <ReservaPage /> },
      { path: "/reservar/confirmada", element: <ConfirmadaPage /> },
      { path: "/cita/:token", element: <GestionPage /> },
      {
        path: "*",
        element: (
          <PaginaSimple
            titulo="No encontramos esta página"
            texto="Puede que el enlace esté incompleto o que la página ya no exista."
          />
        ),
      },
    ],
  },
  ...rutasPanel,
];

export const crearRouter = () => createBrowserRouter(rutas);
