import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { COLOR_SIN_CATEGORIA } from "../../lib/iconosCategoria";

const GRIS_TEXTO = "#64748b";
const GRIS_LINEAS = "#e2e8f0";

// Cuadro que sale al pasar el mouse sobre una barra.
// Recharts le pasa "active" (si el mouse está encima) y "payload" (la barra).
function CuadroCategoria({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const c = payload[0].payload;
  const porcentaje = c.total > 0 ? Math.round((100 * c.resueltos) / c.total) : 0;
  return (
    <div className="rounded-xl bg-white px-3 py-2 text-sm shadow ring-1 ring-slate-200">
      <p className="font-semibold">{c.nombre}</p>
      <p className="text-slate-600">{c.total} reportes</p>
      <p className="text-slate-600">
        {c.resueltos} resueltos ({porcentaje}%)
      </p>
    </div>
  );
}

// Barras acostadas: cuántos reportes hay de cada categoría.
// Cada barra lleva el color de su categoría, igual que los marcadores del mapa.
// porCategoria viene de la base de datos, ya ordenado de mayor a menor:
// [{ nombre: "Baches", color: "#8b5a2b", total: 10, resueltos: 4 }, ...]
export default function GraficaCategorias({ porCategoria }) {
  const hayDatos = porCategoria && porCategoria.length > 0;
  // La altura crece con el número de categorías: 40px por barra
  const alto = hayDatos ? porCategoria.length * 40 + 10 : 0;

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold">Reportes por categoría</h2>
      <p className="text-sm text-slate-500">Qué tipo de problemas reporta más la gente.</p>

      {!hayDatos ? (
        <p className="py-10 text-center text-sm text-slate-500">No hay reportes en este periodo.</p>
      ) : (
        <div className="mt-3" style={{ height: alto }}>
          <ResponsiveContainer width="100%" height="100%">
            {/* layout="vertical" acuesta las barras: las categorías van en el eje Y */}
            <BarChart data={porCategoria} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
              <XAxis type="number" hide allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="nombre"
                width={130}
                tick={{ fill: "#334155", fontSize: 13 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CuadroCategoria />} cursor={{ fill: GRIS_LINEAS, opacity: 0.5 }} />
              <Bar dataKey="total" barSize={22} radius={[0, 4, 4, 0]}>
                {/* Un <Cell> por barra para darle a cada una su color */}
                {porCategoria.map((c) => (
                  <Cell key={c.nombre} fill={c.color || COLOR_SIN_CATEGORIA} />
                ))}
                {/* El número al final de cada barra */}
                <LabelList dataKey="total" position="right" fill={GRIS_TEXTO} fontSize={13} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
