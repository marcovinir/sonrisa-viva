import { createBrowserRouter } from "react-router";
import { GestionPage } from "../features/gestion-cita/pages/GestionPage";
import { InicioPage } from "../features/inicio/pages/InicioPage";
import { LandingPage } from "../features/landing/pages/LandingPage";
import { rutasPanel } from "../features/panel/rutas";
import { ConfirmadaPage } from "../features/reserva/pages/ConfirmadaPage";
import { ReservaPage } from "../features/reserva/pages/ReservaPage";
import { PaginaSimple } from "./paginas/PaginaSimple";

export const rutas = [
  {
    path: "/",
    element: <LandingPage />,
  },
  // Portada v4 en vista previa (sin enlaces, noindex) hasta el PR de cambio (#114).
  { path: "/v4", element: <InicioPage vistaPrevia /> },
  { path: "/reservar", element: <ReservaPage /> },
  { path: "/reservar/confirmada", element: <ConfirmadaPage /> },
  { path: "/cita/:token", element: <GestionPage /> },
  ...rutasPanel,
  {
    path: "*",
    element: (
      <PaginaSimple
        titulo="No encontramos esta página"
        texto="Puede que el enlace esté incompleto o que la página ya no exista."
      />
    ),
  },
];

export const crearRouter = () => createBrowserRouter(rutas);
