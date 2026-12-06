import { claseControl } from "../ui/clases";
import { PERIODOS } from "../../lib/estadisticas";

// Mismo estilo que los demás campos, pero sin w-full para que no ocupe todo el ancho
const claseSelector = claseControl.replace("w-full", "w-auto");

// Selector "Últimos 30 días / 90 días / 12 meses / Todo".
// dias es un número o null (todo). Un <select> solo maneja textos,
// por eso null se guarda como "" y al cambiar se vuelve a convertir.
export default function SelectorPeriodo({ dias, onCambiar }) {
  return (
    <select
      value={dias ?? ""}
      onChange={(e) => onCambiar(e.target.value === "" ? null : Number(e.target.value))}
      className={claseSelector}
      aria-label="Periodo"
    >
      {PERIODOS.map((p) => (
        <option key={p.texto} value={p.dias ?? ""}>
          {p.texto}
        </option>
      ))}
    </select>
  );
}
