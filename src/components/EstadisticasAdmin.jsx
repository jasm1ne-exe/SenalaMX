import { useEffect, useState } from "react";
import { Link } from "react-router";
import { FileWarning, Hourglass, Inbox, ShieldAlert } from "lucide-react";

import EtiquetaEstado from "./EtiquetaEstado";
import GraficaCategorias from "./estadisticas/GraficaCategorias";
import GraficaTendencia from "./estadisticas/GraficaTendencia";
import MapaZonas from "./estadisticas/MapaZonas";
import SelectorPeriodo from "./estadisticas/SelectorPeriodo";
import TarjetaNumero from "./estadisticas/TarjetaNumero";
import { cargarEstadisticasAdmin, formatearDuracion } from "../lib/estadisticas";
import { LISTA_ESTADOS } from "../lib/reportes";

// Días a texto ("3 días") o "—" si no hay dato. La base de datos da días y
// formatearDuracion recibe horas.
function textoDias(dias) {
  if (dias === null || dias === undefined) return "—";
  return formatearDuracion(dias * 24);
}

// Tabla con cada departamento, primero los que tienen más rezago
function TablaDepartamentos({ departamentos }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold">Departamentos</h2>
      <p className="text-sm text-slate-500">
        Recibidos, resueltos y tiempo son del periodo elegido. Abiertos y rezago son de hoy.
      </p>

      {/* overflow-x-auto: en celular la tabla se desliza de lado en vez de salirse */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-slate-500">
            <tr className="border-b border-slate-200">
              <th className="py-2 font-medium">Departamento</th>
              <th className="py-2 text-right font-medium">Recibidos</th>
              <th className="py-2 text-right font-medium">Resueltos</th>
              <th className="py-2 text-right font-medium">Tiempo típico</th>
              <th className="py-2 text-right font-medium">Abiertos hoy</th>
              <th className="py-2 text-right font-medium">Rezago +30 días</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {departamentos.map((d) => (
              <tr key={d.id}>
                <td className="py-2 font-medium">{d.nombre}</td>
                <td className="py-2 text-right">{d.total}</td>
                <td className="py-2 text-right">{d.resueltos}</td>
                <td className="py-2 text-right">{textoDias(d.dias_resolucion)}</td>
                <td className="py-2 text-right">{d.abiertos}</td>
                <td className={`py-2 text-right ${d.rezago > 0 ? "font-semibold text-amber-700" : ""}`}>
                  {d.rezago}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Los reportes abiertos más viejos, con enlace para atenderlos
function ListaRezago({ reportes }) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="font-semibold">Reportes abiertos más antiguos</h2>
        <p className="text-sm text-slate-500">Los que más tiempo llevan esperando.</p>
      </div>
      <ul className="divide-y divide-slate-200 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        {reportes.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{r.titulo}</p>
              <p className="text-xs text-slate-500">
                {r.folio} ·{" "}
                {r.departamento ?? <span className="text-amber-700">Sin departamento</span>} ·{" "}
                <span className={r.dias > 30 ? "font-semibold text-amber-700" : ""}>
                  {r.dias === 1 ? "1 día" : `${r.dias} días`} abierto
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <EtiquetaEstado estado={r.estado} />
              <Link to={`/reporte/${r.id}`} className="text-sm font-medium text-marca-600 hover:underline">
                Gestionar
              </Link>
            </div>
          </li>
        ))}
        {reportes.length === 0 && <li className="p-4 text-sm text-slate-500">No hay reportes abiertos. ¡Todo al día!</li>}
      </ul>
    </section>
  );
}

// Pestaña "Estadísticas" del panel de administración.
// Muestra dónde se atora el trabajo: rezago, departamentos lentos,
// solicitudes sin contestar y cierres con mala evidencia.
export default function EstadisticasAdmin() {
  const [dias, setDias] = useState(30);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;
    cargarEstadisticasAdmin(dias).then(({ data, error }) => {
      if (cancelado) return;
      if (error) {
        console.error(error);
        setError(true);
      } else {
        setError(false);
        setDatos(data);
      }
      setCargando(false);
    });
    return () => {
      cancelado = true;
    };
  }, [dias]);

  function cambiarPeriodo(nuevosDias) {
    setDias(nuevosDias);
    setCargando(true);
  }

  if (!datos) {
    return (
      <p className={`text-sm ${error ? "text-red-700" : "text-slate-500"}`}>
        {error ? "No se pudieron cargar las estadísticas." : "Cargando…"}
      </p>
    );
  }

  const { totales, solicitudes } = datos;
  // "hoy" se agregó después a la función SQL; si la base de datos todavía
  // tiene la versión vieja, se muestra "—" en vez de tronar
  const hoy = datos.hoy ?? { abiertos: "—", rezago: "—" };
  const porEstado = datos.por_estado ?? {};

  return (
    <div className={`space-y-5 ${cargando ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Las tarjetas de arriba son de hoy. Lo demás depende del periodo.
        </p>
        <SelectorPeriodo dias={dias} onCambiar={cambiarPeriodo} />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          No se pudieron actualizar las estadísticas. Se muestran las anteriores.
        </p>
      )}

      {/* Lo urgente, de hoy */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <TarjetaNumero
          Icono={Inbox}
          etiqueta="Abiertos hoy"
          valor={hoy.abiertos}
          ayuda={`${datos.sin_departamento} sin departamento`}
        />
        <TarjetaNumero
          Icono={Hourglass}
          etiqueta="Rezago (+30 días)"
          valor={hoy.rezago}
          tono={hoy.rezago > 0 ? "alerta" : "bien"}
          ayuda="Abiertos desde hace más de un mes"
        />
        <TarjetaNumero
          Icono={FileWarning}
          etiqueta="Solicitudes por revisar"
          valor={solicitudes.pendientes}
          tono={solicitudes.pendientes > 0 ? "alerta" : "normal"}
          ayuda={`Se contestan en ${formatearDuracion(solicitudes.horas_revision)} (típico)`}
        />
        <TarjetaNumero
          Icono={ShieldAlert}
          etiqueta="Cierres rechazados"
          valor={
            solicitudes.porcentaje_cierres_rechazados === null
              ? "—"
              : `${solicitudes.porcentaje_cierres_rechazados}%`
          }
          ayuda="Cierres devueltos por evidencia insuficiente (periodo)"
        />
      </div>

      {/* Resumen del periodo: cuántos hay en cada estado y los tiempos */}
      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">En el periodo</h2>
        <p className="mt-1 text-sm text-slate-600">
          {totales.recibidos} recibidos · {totales.porcentaje_resuelto ?? "—"}% resueltos · se resuelven en{" "}
          {textoDias(totales.dias_resolucion)} · primera respuesta en{" "}
          {formatearDuracion(totales.horas_primera_respuesta)}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {LISTA_ESTADOS.map((estado) => (
            <div key={estado} className="flex items-center gap-2">
              <EtiquetaEstado estado={estado} />
              <span className="font-semibold">{porEstado[estado] ?? 0}</span>
            </div>
          ))}
        </div>
      </section>

      <TablaDepartamentos departamentos={datos.por_departamento} />
      <ListaRezago reportes={datos.rezago} />
      <GraficaTendencia porMes={datos.por_mes} />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <GraficaCategorias porCategoria={datos.por_categoria} />
        <MapaZonas zonas={datos.zonas} />
      </div>
    </div>
  );
}
