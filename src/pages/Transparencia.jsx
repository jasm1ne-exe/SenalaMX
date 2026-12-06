import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, Clock, Inbox, Plus, Search } from "lucide-react";

import AntesDespues from "../components/estadisticas/AntesDespues";
import GraficaCategorias from "../components/estadisticas/GraficaCategorias";
import GraficaTendencia from "../components/estadisticas/GraficaTendencia";
import MapaZonas from "../components/estadisticas/MapaZonas";
import SelectorPeriodo from "../components/estadisticas/SelectorPeriodo";
import TarjetaNumero from "../components/estadisticas/TarjetaNumero";
import VolverAlMapa from "../components/ui/VolverAlMapa";
import { cargarEstadisticasPublicas, formatearDuracion } from "../lib/estadisticas";

// Página pública: cualquiera (con o sin cuenta) ve cuántos reportes se
// resuelven y en cuánto tiempo. La idea es que el ciudadano vea que
// reportar sirve. Solo se muestran números agrupados, nunca datos personales.
export default function Transparencia() {
  const [dias, setDias] = useState(null); // null = todo el historial
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;
    cargarEstadisticasPublicas(dias).then(({ data, error }) => {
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

  const totales = datos?.totales;

  // dias_resolucion viene en días y formatearDuracion recibe horas, por eso el * 24
  let tiempoResolucion = "—";
  if (totales && totales.dias_resolucion !== null) {
    tiempoResolucion = formatearDuracion(totales.dias_resolucion * 24);
  }

  return (
    <div className="px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-5">
        <VolverAlMapa />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Resultados de SeñalaMX</h1>
            <p className="text-sm text-slate-600">
              Cuántos reportes de la ciudadanía se atienden y en cuánto tiempo.
            </p>
          </div>
          <SelectorPeriodo dias={dias} onCambiar={cambiarPeriodo} />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            No se pudieron cargar las estadísticas. Intenta de nuevo más tarde.
          </p>
        )}

        {/* La primera vez no hay datos: se muestra "Cargando…".
            Al cambiar de periodo se dejan los números viejos un poco transparentes
            mientras llegan los nuevos, así la página no "brinca". */}
        {!datos && cargando && <p className="text-sm text-slate-500">Cargando…</p>}

        {totales && (
          <div className={`grid gap-3 sm:grid-cols-3 ${cargando ? "opacity-50" : ""}`}>
            <TarjetaNumero
              Icono={Inbox}
              etiqueta="Reportes recibidos"
              valor={totales.recibidos}
              ayuda={`${totales.en_atencion} en atención ahora`}
            />
            <TarjetaNumero
              Icono={CircleCheck}
              etiqueta="Reportes resueltos"
              valor={totales.resueltos}
              tono="bien"
              ayuda={
                totales.porcentaje_resuelto === null
                  ? "Todavía no hay reportes en este periodo"
                  : `${totales.porcentaje_resuelto}% de los reportes válidos`
              }
            />
            <TarjetaNumero
              Icono={Clock}
              etiqueta="Tiempo típico para resolver"
              valor={tiempoResolucion}
              ayuda={`Primera respuesta en ${formatearDuracion(totales.horas_primera_respuesta)}`}
            />
          </div>
        )}

        {/* La tendencia siempre es de los últimos 12 meses (no depende del periodo) */}
        {datos && <GraficaTendencia porMes={datos.por_mes} />}

        {/* Las fotos tampoco dependen del periodo: siempre son las más recientes */}
        <AntesDespues />

        {datos && (
          // En escritorio van lado a lado; en celular una debajo de otra
          <div className={`grid items-start gap-5 lg:grid-cols-2 ${cargando ? "opacity-50" : ""}`}>
            <GraficaCategorias porCategoria={datos.por_categoria} />
            <MapaZonas
              zonas={datos.zonas}
              nota="Cada círculo agrupa los reportes de un área de ~1 km. Por privacidad solo se muestran áreas con 3 reportes o más."
            />
          </div>
        )}

        {/* Invitación a participar */}
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-marca-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-marca-700">¿Viste un problema en tu calle?</p>
            <p className="text-sm text-slate-600">Cada reporte cuenta para que se atienda.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-marca-600 px-4 py-2 text-sm font-semibold text-white hover:bg-marca-700"
            >
              <Plus className="h-4 w-4" />
              Reportar un problema
            </Link>
            <Link
              to="/seguimiento"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-marca-700 ring-1 ring-marca-100 hover:bg-marca-100"
            >
              <Search className="h-4 w-4" />
              Consultar mi folio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
