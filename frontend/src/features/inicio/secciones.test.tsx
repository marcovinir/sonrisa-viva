import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { colones } from "../../shared/lib/formato";
import { renderEn } from "../../test/render";
import { CATEGORIAS, SERVICIOS, servidor } from "../../test/servidor";
import { tratamiento } from "./tratamiento";

const seccion = (id: string) => document.getElementById(id)!;

describe("Tratamientos", () => {
  it("lista los servicios con duración, precio y su enlace para reservar", async () => {
    renderEn("/v4");
    const s = seccion("tratamientos");
    const enlace = await within(s).findByRole("link", { name: "Reservar Valoración general" });
    expect(enlace).toHaveAttribute("href", "/reservar?servicio=11");
    expect(s.textContent).toContain(`30 min · ${colones(15000)}`);
    expect(within(s).getByRole("heading", { name: "Limpieza dental" })).toBeInTheDocument();
  });

  it("filtra por categoría con chips", async () => {
    renderEn("/v4");
    const s = seccion("tratamientos");
    await within(s).findByRole("heading", { name: "Limpieza dental" });
    const nombres = ["Todos", ...CATEGORIAS.map((c) => c.nombre)];
    for (const n of nombres) expect(within(s).getByRole("button", { name: n })).toBeInTheDocument();
    expect(within(s).getByRole("button", { name: "Todos" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(within(s).getByRole("button", { name: "Estética" }));
    expect(within(s).getByRole("button", { name: "Estética" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const titulos = within(s)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titulos).toEqual(["Blanqueamiento"]);
  });

  it("muestra 6 y despliega el resto con «Ver los N tratamientos»", async () => {
    const muchos = Array.from({ length: 8 }, (_, i) => ({
      ...SERVICIOS[0],
      id: 100 + i,
      nombre: `Servicio ${i + 1}`,
      slug: `servicio-${i + 1}`,
    }));
    servidor.use(http.get("/api/v1/servicios/", () => HttpResponse.json(muchos)));
    renderEn("/v4");
    const s = seccion("tratamientos");
    await within(s).findByRole("heading", { name: "Servicio 1" });
    expect(within(s).getAllByRole("heading", { level: 3 })).toHaveLength(6);
    await userEvent.click(within(s).getByRole("button", { name: "Ver los 8 tratamientos" }));
    expect(within(s).getAllByRole("heading", { level: 3 })).toHaveLength(8);
    expect(within(s).queryByRole("button", { name: /^Ver los/ })).toBeNull();
  });
});

describe("Primera visita", () => {
  it("son tres pasos en orden", async () => {
    renderEn("/v4");
    const titulo = await screen.findByRole("heading", { name: "Tres pasos, sin letra pequeña." });
    const lista = titulo.closest("section")!.querySelector("ol")!;
    expect(
      within(lista)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(["Reservas en un minuto", "Valoración con calma", "Plan y precio antes de empezar"]);
  });
});

describe("Especialistas", () => {
  it("cada especialista tiene su tratamiento, especialidad y el enlace a sus horas", async () => {
    renderEn("/v4");
    const s = seccion("especialistas");
    expect(
      await within(s).findByRole("heading", { name: "Dra. Laura Vargas Rojas" }),
    ).toBeInTheDocument();
    expect(within(s).getByText("Odontología general")).toBeInTheDocument();
    expect(
      within(s).getByRole("link", { name: "Ver las horas de Dra. Laura Vargas Rojas" }),
    ).toHaveAttribute("href", "/reservar?dentista=5");
    expect(
      within(s).getByRole("link", { name: "Ver las horas de Dr. Andrés Mora Jiménez" }),
    ).toHaveAttribute("href", "/reservar?dentista=6");
  });

  it("si la foto no carga o no hay, muestra las iniciales", async () => {
    renderEn("/v4");
    const s = seccion("especialistas");
    const foto = await within(s).findByRole("img", { name: "Retrato de Dra. Laura Vargas Rojas" });
    expect(foto.tagName).toBe("IMG");
    fireEvent.error(foto);
    await waitFor(() =>
      expect(
        within(s).getByRole("img", { name: "Retrato de Dra. Laura Vargas Rojas" }),
      ).toHaveTextContent("LV"),
    );
    // Andrés no tiene foto_url: iniciales desde el principio.
    expect(
      within(s).getByRole("img", { name: "Retrato de Dr. Andrés Mora Jiménez" }),
    ).toHaveTextContent("AM");
  });
});

describe("tratamiento()", () => {
  it.each([
    ["Laura", "Dra."],
    ["Valeria", "Dra."],
    ["Andrés", "Dr."],
    ["Diego", "Dr."],
    ["Ximena", ""],
  ])("%s → «%s»", (nombre, esperado) => {
    expect(tratamiento(nombre)).toBe(esperado);
  });
});
