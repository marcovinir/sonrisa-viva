/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Vitest no procesa CSS (ni con ?raw): se lee el archivo real (cwd = frontend/).
const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

// Contraste WCAG 2.x entre dos colores #RRGGBB.
const canal = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminancia = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => canal(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// Los valores salen del CSS real, para que la prueba falle si alguien cambia un color.
const token = (nombre: string) => {
  const m = css.match(new RegExp(`--color-${nombre}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`No está el token --color-${nombre} en index.css`);
  return m[1];
};

describe("paleta de la web pública (tema-publico)", () => {
  it.each([
    ["noche", "coral"],
    ["crema", "noche"],
    ["piedra", "noche"],
    ["coral-claro", "noche"],
    ["terracota", "crema"],
    ["terracota", "arena-suave"],
    ["gris-calido", "crema"],
    ["gris-calido", "arena-suave"],
    ["noche", "crema"],
  ])("texto %s sobre %s ≥ 4.5:1", (texto, fondo) => {
    expect(contraste(token(texto), token(fondo))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["terracota", "crema"],
    ["coral-claro", "noche"],
  ])("foco %s sobre %s ≥ 3:1", (foco, fondo) => {
    expect(contraste(token(foco), token(fondo))).toBeGreaterThanOrEqual(3);
  });
});
