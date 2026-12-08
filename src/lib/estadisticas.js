import { supabase } from "./supabaseClient";
import { COLUMNAS_REPORTE } from "./reportes";

// Opciones del selector de periodo. dias null = todo el historial.
export const PERIODOS = [
  { dias: 30, texto: "Últimos 30 días" },
  { dias: 90, texto: "Últimos 90 días" },
  { dias: 365, texto: "Últimos 12 meses" },
  { dias: null, texto: "Todo el historial" },
];

// Estadísticas para la página pública /transparencia
// (función estadisticas_publicas en la base de datos)
export function cargarEstadisticasPublicas(dias) {
  return supabase.rpc("estadisticas_publicas", { p_dias: dias });
}

// Estadísticas para la pestaña del admin (falla si no eres admin)
export function cargarEstadisticasAdmin(dias) {
  return supabase.rpc("estadisticas_admin", { p_dias: dias });
}

// Últimos reportes resueltos que tienen foto de antes y de después.
// Se leen de la vista pública, que solo da la foto de resolución
// si el reporte está resuelto.
export function cargarUltimosResueltos() {
  return supabase
    .from("reportes_publicos")
    .select(COLUMNAS_REPORTE)
    .eq("estado", "resuelto")
    .not("foto_path", "is", null)
    .not("foto_resolucion", "is", null)
    .order("created_at", { ascending: false })
    .limit(6);
}

// Convierte horas en un texto corto: "45 min", "5 h", "1 día", "12 días".
// Para días se manda dias * 24. Si no hay dato devuelve "—".
// Si tardó menos de un minuto dice "menos de 1 min" (antes decía "0 min",
// que parecía un error).
export function formatearDuracion(horas) {
  if (horas === null || horas === undefined) return "—";
  if (horas < 1) {
    const minutos = Math.round(horas * 60);
    if (minutos < 1) return "menos de 1 min";
    return minutos + " min";
  }
  if (horas < 24) return Math.round(horas) + " h";
  const dias = Math.round(horas / 24);
  return dias === 1 ? "1 día" : dias + " días";
}

// Nombre corto del mes para la gráfica: "2026-11" -> "nov 26"
export function nombreMes(mes) {
  const [anio, numero] = mes.split("-");
  const fecha = new Date(Number(anio), Number(numero) - 1, 1);
  const texto = fecha.toLocaleString("es-MX", { month: "short" }).replace(".", "");
  return texto + " " + anio.slice(2);
}
