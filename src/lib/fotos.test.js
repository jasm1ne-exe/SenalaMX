import { describe, it, expect } from "vitest";
import { validarFoto } from "./fotos";

// validarFoto solo lee type y size, asi que no hace falta un archivo de verdad,
// con un objeto que tenga esas dos cosas basta
const MB = 1024 * 1024;

describe("validarFoto", () => {
  it("acepta una imagen normal", () => {
    expect(validarFoto({ type: "image/jpeg", size: 2 * MB })).toBe(null);
    expect(validarFoto({ type: "image/png", size: 500 })).toBe(null);
  });

  it("acepta una imagen de justo 15 MB", () => {
    expect(validarFoto({ type: "image/webp", size: 15 * MB })).toBe(null);
  });

  it("rechaza archivos que no son imagen", () => {
    expect(validarFoto({ type: "application/pdf", size: 1 * MB })).toBe(
      "El archivo debe ser una imagen."
    );
    expect(validarFoto({ type: "video/mp4", size: 1 * MB })).toBe(
      "El archivo debe ser una imagen."
    );
  });

  it("rechaza imagenes de mas de 15 MB", () => {
    expect(validarFoto({ type: "image/jpeg", size: 15 * MB + 1 })).toBe(
      "La imagen es demasiado grande (máximo 15 MB)."
    );
  });
});
