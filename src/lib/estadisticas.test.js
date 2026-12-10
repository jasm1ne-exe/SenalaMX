import { describe, it, expect } from "vitest";
import { formatearDuracion, nombreMes } from "./estadisticas";

describe("formatearDuracion", () => {
  it("pone un guion si no hay dato", () => {
    expect(formatearDuracion(null)).toBe("—");
    expect(formatearDuracion(undefined)).toBe("—");
  });

  // este era el bug de antes, salia "0 min"
  it("dice 'menos de 1 min' si tardo muy poquito", () => {
    expect(formatearDuracion(0)).toBe("menos de 1 min");
    expect(formatearDuracion(0.001)).toBe("menos de 1 min");
  });

  it("muestra minutos si es menos de una hora", () => {
    expect(formatearDuracion(0.5)).toBe("30 min");
    expect(formatearDuracion(0.75)).toBe("45 min");
  });

  it("muestra horas si es menos de un dia", () => {
    expect(formatearDuracion(1)).toBe("1 h");
    expect(formatearDuracion(5)).toBe("5 h");
    expect(formatearDuracion(23)).toBe("23 h");
  });

  it("dice '1 día' en singular", () => {
    expect(formatearDuracion(24)).toBe("1 día");
  });

  it("dice 'días' en plural", () => {
    expect(formatearDuracion(48)).toBe("2 días");
    expect(formatearDuracion(12 * 24)).toBe("12 días");
  });
});

describe("nombreMes", () => {
  it("convierte '2026-11' en 'nov 26'", () => {
    expect(nombreMes("2026-11")).toBe("nov 26");
  });

  it("funciona con enero y diciembre", () => {
    expect(nombreMes("2025-01")).toBe("ene 25");
    expect(nombreMes("2026-12")).toBe("dic 26");
  });

  it("no deja el punto del mes abreviado", () => {
    expect(nombreMes("2026-09")).not.toContain(".");
  });
});
