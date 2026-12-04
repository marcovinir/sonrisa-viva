import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, MENSAJE_WHATSAPP } from "./whatsapp";

const texto = encodeURIComponent(MENSAJE_WHATSAPP);

describe("enlaceWhatsApp", () => {
  it("el mensaje es el de la clínica", () => {
    expect(MENSAJE_WHATSAPP).toBe("Hola, Sonrisa Viva. Quisiera consultar sobre una cita.");
  });

  it("con número arma wa.me/<número>", () => {
    expect(enlaceWhatsApp("50688887777")).toBe(`https://wa.me/50688887777?text=${texto}`);
  });

  it("limpia espacios, guiones y el signo +", () => {
    expect(enlaceWhatsApp("+506 8888-7777")).toBe(`https://wa.me/50688887777?text=${texto}`);
  });

  it.each([[""], [undefined]])("sin número (%j) deja elegir el contacto", (numero) => {
    expect(enlaceWhatsApp(numero)).toBe(`https://wa.me/?text=${texto}`);
  });
});
