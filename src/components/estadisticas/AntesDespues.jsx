import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CircleCheck } from "lucide-react";

import { cargarUltimosResueltos } from "../../lib/estadisticas";
import { urlEvidencia } from "../../lib/funcionarios";
import { urlFoto } from "../../lib/reportes";

// Una tarjeta: la foto que mandó el ciudadano y la foto de cómo quedó.
function TarjetaAntesDespues({ reporte }) {
  const [urlDespues, setUrlDespues] = useState(null);

  // La foto de "después" está en el bucket privado de evidencias, así que
  // se pide una URL firmada (igual que en FotoResolucion.jsx).
  useEffect(() => {
    let cancelado = false;
    urlEvidencia(reporte.foto_resolucion).then((u) => {
      if (!cancelado) setUrlDespues(u);
    });
    return () => {
      cancelado = true;
    };
  }, [reporte.foto_resolucion]);

  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="grid grid-cols-2 gap-0.5 bg-slate-200">
        <div className="relative aspect-square bg-slate-100">
          <img
            src={urlFoto(reporte.foto_path)}
            alt={`Antes: ${reporte.titulo}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-slate-700">
            Antes
          </span>
        </div>
        <div className="relative aspect-square bg-slate-100">
          {/* Mientras llega la URL firmada se queda el fondo gris */}
          {urlDespues && (
            <img
              src={urlDespues}
              alt={`Después: ${reporte.titulo}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          )}
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">
            <CircleCheck className="h-3 w-3" />
            Después
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{reporte.titulo}</p>
          <p className="text-xs text-slate-500">{reporte.categoria?.nombre}</p>
        </div>
        <Link
          to={`/reporte/${reporte.id}`}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-marca-600 hover:underline"
        >
          Ver
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </li>
  );
}

// Galería de los últimos reportes resueltos con foto de antes y después.
// Es la prueba más clara de que reportar sirve. No depende del periodo
// elegido: siempre muestra los más recientes.
// Si todavía no hay ninguno, la sección no se muestra.
export default function AntesDespues() {
  const [reportes, setReportes] = useState([]);

  useEffect(() => {
    let cancelado = false;
    cargarUltimosResueltos().then(({ data, error }) => {
      if (cancelado) return;
      if (error) console.error(error);
      setReportes(data ?? []);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  if (reportes.length === 0) return null;

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-semibold">Antes y después</h2>
        <p className="text-sm text-slate-500">Problemas que la ciudadanía reportó y ya se resolvieron.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reportes.map((r) => (
          <TarjetaAntesDespues key={r.id} reporte={r} />
        ))}
      </ul>
    </section>
  );
}
