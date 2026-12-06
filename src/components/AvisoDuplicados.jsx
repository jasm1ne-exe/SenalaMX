import { ExternalLink, TriangleAlert } from "lucide-react";

import EtiquetaEstado from "./EtiquetaEstado";

// Texto de la distancia: la base de datos la da en decenas de metros
function textoDistancia(metros) {
  if (metros < 10) return "en el mismo lugar";
  return `a ~${metros} m`;
}

// Recuadro del formulario que avisa si ya hay reportes parecidos cerca.
// No bloquea nada: si es otro problema, el ciudadano envía su reporte igual.
// reportes: lo que devuelve buscarReportesCercanos (ya filtrado por categoría)
export default function AvisoDuplicados({ reportes }) {
  if (reportes.length === 0) return null;

  const cuantos = reportes.length === 1 ? "Ya hay 1 reporte parecido" : `Ya hay ${reportes.length} reportes parecidos`;

  return (
    <div role="status" className="rounded-xl bg-amber-50 p-3 text-sm ring-1 ring-amber-200">
      <p className="flex items-center gap-1.5 font-semibold text-amber-800">
        <TriangleAlert className="h-4 w-4 shrink-0" />
        {cuantos} cerca. ¿Es el mismo problema?
      </p>
      <p className="mt-0.5 text-xs text-amber-800">
        Si es el mismo, no hace falta reportarlo otra vez: ya se está atendiendo.
      </p>

      <ul className="mt-2 space-y-1.5">
        {reportes.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2">
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-800">{r.titulo}</p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <EtiquetaEstado estado={r.estado} />
                {textoDistancia(r.distancia_m)}
              </p>
            </div>
            {/* Se abre en otra pestaña para no perder lo que ya se escribió en el formulario */}
            <a
              href={`/reporte/${r.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-marca-600 hover:underline"
            >
              Ver
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
