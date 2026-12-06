import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";

import EtiquetaEstado from "../components/EtiquetaEstado";
import VolverAlMapa from "../components/ui/VolverAlMapa";
import { useAuth } from "../context/useAuth";
import { cargarMisReportes } from "../lib/reportes";

// Página "Mis reportes": la lista de los reportes que el usuario hizo con su
// cuenta, para que no dependa de tener anotado el folio.
export default function MisReportes() {
  const { user } = useAuth();
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;
    cargarMisReportes(user.id).then(({ data, error }) => {
      if (cancelado) return;
      if (error) {
        console.error(error);
        setError(true);
      }
      setReportes(data ?? []);
      setCargando(false);
    });
    return () => {
      cancelado = true;
    };
  }, [user.id]);

  // Resumen de arriba: cuántos hay y cuántos ya se resolvieron
  let resueltos = 0;
  for (const r of reportes) {
    if (r.estado === "resuelto") resueltos++;
  }

  return (
    <div className="px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <VolverAlMapa />

        <div>
          <h1 className="text-xl font-bold">Mis reportes</h1>
          {!cargando && reportes.length > 0 && (
            <p className="text-sm text-slate-600">
              {reportes.length === 1 ? "Tienes 1 reporte" : `Tienes ${reportes.length} reportes`} ·{" "}
              {resueltos === 1 ? "1 resuelto" : `${resueltos} resueltos`}
            </p>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            No se pudieron cargar tus reportes. Intenta de nuevo más tarde.
          </p>
        )}

        {cargando ? (
          <p className="text-sm text-slate-500">Cargando…</p>
        ) : reportes.length === 0 && !error ? (
          // Todavía no tiene reportes
          <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
            <p className="font-medium">Aún no has hecho ningún reporte con tu cuenta.</p>
            <p className="mt-1 text-sm text-slate-500">
              Cuando veas un problema en la calle, márcalo en el mapa y aquí podrás ver cómo va.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-marca-600 px-4 py-2 text-sm font-semibold text-white hover:bg-marca-700"
            >
              <Plus className="h-4 w-4" />
              Reportar un problema
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            {reportes.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{r.titulo}</p>
                  <p className="text-xs text-slate-500">
                    {r.folio} · {r.categoria?.nombre} · {new Date(r.created_at).toLocaleDateString("es-MX")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <EtiquetaEstado estado={r.estado} />
                  {/* Seguimiento funciona con todos los estados, también con los rechazados */}
                  <Link
                    to={`/seguimiento?folio=${r.folio}`}
                    className="text-sm font-medium text-marca-600 hover:underline"
                  >
                    Ver
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Los reportes sin sesión no tienen usuario_id, por eso no salen aquí */}
        <p className="text-xs text-slate-500">
          Los reportes que enviaste sin iniciar sesión no aparecen aquí. Puedes consultarlos con su folio en{" "}
          <Link to="/seguimiento" className="font-medium text-marca-700 hover:underline">
            Consultar mi folio
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
