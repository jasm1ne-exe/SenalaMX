import { describe, it, expect } from "vitest";
import { normalizarFolio } from "./reportes";

describe("normalizarFolio", () => {
  it("deja igual un folio que ya esta bien", () => {
    expect(normalizarFolio("MGD-0015")).toBe("MGD-0015");
  });

  it("acepta minusculas", () => {
    expect(normalizarFolio("mgd-15")).toBe("MGD-0015");
  });

  it("acepta solo el numero", () => {
    expect(normalizarFolio("15")).toBe("MGD-0015");
    expect(normalizarFolio("7")).toBe("MGD-0007");
  });

  it("quita los espacios de los lados y de en medio", () => {
    expect(normalizarFolio(" MGD-0015 ")).toBe("MGD-0015");
    expect(normalizarFolio("MGD - 15")).toBe("MGD-0015");
  });

  it("acepta el folio sin guion", () => {
    expect(normalizarFolio("mgd15")).toBe("MGD-0015");
  });

  it("quita ceros de mas", () => {
    expect(normalizarFolio("MGD-000015")).toBe("MGD-0015");
  });

  it("no corta folios de mas de 4 digitos", () => {
    expect(normalizarFolio("12345")).toBe("MGD-12345");
  });

  it("si no parece folio lo regresa en mayusculas", () => {
    expect(normalizarFolio("hola")).toBe("HOLA");
    expect(normalizarFolio(" abc-12 ")).toBe("ABC-12");
  });
});
