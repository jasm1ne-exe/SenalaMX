import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { nombreMes } from "../../lib/estadisticas";

// Colores de las dos líneas (revisados para que se distingan también con daltonismo).
// El verde es el mismo de la etiqueta "Resuelto".
const COLOR_RECIBIDOS = "#257de0";
const COLOR_RESUELTOS = "#008a17";
// Gris de los textos de los ejes (slate-500) y de la cuadrícula (slate-200)
const GRIS_TEXTO = "#64748b";
const GRIS_LINEAS = "#e2e8f0";

// Pone el nombre de la línea solo en el último punto (en vez de un número en
// cada punto, que se vería amontonado). Recharts llama a esta función por cada
// punto y le pasa su posición (x, y) y su número de punto (index).
function etiquetaFinal(texto, color, total) {
  return function Etiqueta({ x, y, index }) {
    if (index !== total - 1) return null;
    return (
      <text x={x + 8} y={y + 4} fill={GRIS_TEXTO} fontSize={12}>
        <tspan fill={color}>●</tspan> {texto}
      </text>
    );
  };
}

// Línea de tiempo con los reportes recibidos y resueltos de cada mes.
// porMes viene de la base de datos: [{ mes: "2026-01", recibidos: 3, resueltos: 1 }, ...]
export default function GraficaTendencia({ porMes }) {
  if (!porMes || porMes.length === 0) return null;

  // Se agrega el nombre corto del mes a cada fila, ej: "nov 26"
  const datos = porMes.map((m) => ({ ...m, nombre: nombreMes(m.mes) }));
  const hayDatos = datos.some((m) => m.recibidos > 0 || m.resueltos > 0);

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold">Reportes por mes</h2>
      <p className="text-sm text-slate-500">Últimos 12 meses. Los resueltos se cuentan en el mes en que se resolvieron.</p>

      {!hayDatos ? (
        <p className="py-10 text-center text-sm text-slate-500">Todavía no hay reportes en los últimos 12 meses.</p>
      ) : (
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            {/* margin.right deja espacio para los nombres al final de las líneas */}
            <LineChart data={datos} margin={{ top: 8, right: 90, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke={GRIS_LINEAS} />
              <XAxis
                dataKey="nombre"
                tick={{ fill: GRIS_TEXTO, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: GRIS_TEXTO, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                labelStyle={{ fontWeight: 600 }}
                contentStyle={{ borderRadius: 12, borderColor: GRIS_LINEAS, fontSize: 13 }}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: 13 }} />
              <Line
                type="monotone"
                dataKey="recibidos"
                name="Recibidos"
                stroke={COLOR_RECIBIDOS}
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                activeDot={{ r: 5 }}
                label={etiquetaFinal("Recibidos", COLOR_RECIBIDOS, datos.length)}
              />
              <Line
                type="monotone"
                dataKey="resueltos"
                name="Resueltos"
                stroke={COLOR_RESUELTOS}
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                activeDot={{ r: 5 }}
                label={etiquetaFinal("Resueltos", COLOR_RESUELTOS, datos.length)}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Los mismos datos en tabla, para quien no puede ver bien la gráfica */}
      {hayDatos && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-slate-600 hover:text-slate-900">Ver como tabla</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 font-medium">Mes</th>
                <th className="py-1 text-right font-medium">Recibidos</th>
                <th className="py-1 text-right font-medium">Resueltos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {datos.map((m) => (
                <tr key={m.mes}>
                  <td className="py-1">{m.nombre}</td>
                  <td className="py-1 text-right">{m.recibidos}</td>
                  <td className="py-1 text-right">{m.resueltos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}
