import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { renderEn } from "../../test/render";
import { servidor } from "../../test/servidor";

const RAIZ = "/";

afterEach(() => {
  vi.useRealTimers();
});

describe("Portada v4: base", () => {
  it("vive dentro de .tema-publico", async () => {
    const { container } = renderEn(RAIZ);
    await screen.findByRole("banner");
    expect(container.querySelector(".tema-publico")).not.toBeNull();
  });

  it("la portada ya no es vista previa: sin noindex", async () => {
    renderEn(RAIZ);
    await screen.findByRole("banner");
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it("el encabezado tiene «Agendar cita» y las anclas de la página", async () => {
    renderEn(RAIZ);
    const header = await screen.findByRole("banner");
    expect(within(header).getByRole("link", { name: "Agendar cita" })).toHaveAttribute(
      "href",
      "/reservar",
    );
    const nav = within(header).getByRole("navigation", { name: "Principal" });
    const anclas = within(nav)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(anclas).toEqual(["#tratamientos", "#especialistas", "#preguntas", "#visitanos"]);
    for (const id of ["inicio", "tratamientos", "especialistas", "preguntas", "visitanos"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  it("el encabezado muestra el estado del horario", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T10:00:00-06:00")); // martes
    renderEn(RAIZ);
    const header = await screen.findByRole("banner");
    expect(within(header).getByText("Abierto hoy hasta las 5:00 p. m.")).toBeInTheDocument();
  });

  it("en el teléfono hay «Agendar» y el menú abre, cierra con Esc y devuelve el foco", async () => {
    renderEn(RAIZ);
    const header = await screen.findByRole("banner");
    expect(within(header).getByRole("link", { name: "Agendar" })).toHaveAttribute(
      "href",
      "/reservar",
    );
    const boton = within(header).getByRole("button", { name: "Abrir menú" });
    await userEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "true");
    const menu = document.getElementById(boton.getAttribute("aria-controls")!)!;
    expect(within(menu).getByRole("link", { name: "Preguntas" })).toHaveAttribute(
      "href",
      "#preguntas",
    );
    await userEvent.keyboard("{Escape}");
    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(boton).toHaveFocus();
  });

  it("la barra inferior del teléfono tiene «Agendar cita» y WhatsApp", async () => {
    renderEn(RAIZ);
    const barra = await screen.findByRole("navigation", { name: "Acciones rápidas" });
    expect(within(barra).getByRole("link", { name: "Agendar cita" })).toHaveAttribute(
      "href",
      "/reservar",
    );
    const wa = within(barra).getByRole("link", { name: "Escribir por WhatsApp" });
    expect(wa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
    expect(wa).toHaveAttribute("target", "_blank");
    expect(wa.getAttribute("rel")).toContain("noopener");
  });

  it("hay un botón flotante de WhatsApp para escritorio", async () => {
    renderEn(RAIZ);
    await screen.findByRole("banner");
    const enlaces = screen.getAllByRole("link", { name: "Escribir por WhatsApp" });
    expect(enlaces.length).toBeGreaterThanOrEqual(2);
    for (const a of enlaces) expect(a.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  });

  it("el pie tiene «Acceso del personal» y aclara que la clínica es ficticia", async () => {
    renderEn(RAIZ);
    const pie = await screen.findByRole("contentinfo");
    expect(within(pie).getByRole("link", { name: "Acceso del personal" })).toHaveAttribute(
      "href",
      "/panel/login",
    );
    expect(within(pie).getByText(/Clínica ficticia/)).toBeInTheDocument();
  });

  it("no hay enlaces tel: a números inventados", async () => {
    const { container } = renderEn(RAIZ);
    await screen.findByRole("banner");
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
  });

  it.each(["/reservar", "/reservar/confirmada", "/cita/token-de-prueba", "/no-existe"])(
    "%s también usa el tema del paciente",
    async (ruta) => {
      servidor.use(
        http.get("/api/v1/citas/gestion/:token/", () =>
          HttpResponse.json({ detalle: "No encontramos la cita.", campos: {} }, { status: 404 }),
        ),
      );
      const { container } = renderEn(ruta);
      await screen.findAllByRole("heading");
      expect(container.querySelector(".tema-publico")).not.toBeNull();
    },
  );

  it("/v4 ya no existe y el panel no usa el tema del paciente", async () => {
    const v4 = renderEn("/v4");
    expect(
      await screen.findByRole("heading", { name: /no encontramos esta página/i }),
    ).toBeInTheDocument();
    v4.unmount();
    const { container } = renderEn("/panel/login");
    await screen.findByRole("heading", { name: /iniciar sesión/i });
    expect(container.querySelector(".tema-publico")).toBeNull();
  });
});
