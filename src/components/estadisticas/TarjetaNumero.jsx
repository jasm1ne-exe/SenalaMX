// Tarjeta con un número grande, ej: "128 reportes resueltos".
// - etiqueta: qué es el número
// - valor: el número o texto ya formateado ("75%", "3 días")
// - ayuda: texto chico opcional debajo, para explicar la cifra
// - tono: "normal", "bien" (verde) o "alerta" (ámbar), cambia el color del número
// - Icono: opcional, un ícono de lucide-react
const COLORES = {
  normal: "text-slate-900",
  bien: "text-green-700",
  alerta: "text-amber-700",
};

export default function TarjetaNumero({ etiqueta, valor, ayuda, tono = "normal", Icono }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <p className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
        {Icono && <Icono className="h-4 w-4 text-marca-600" />}
        {etiqueta}
      </p>
      <p className={`mt-1 text-3xl font-bold ${COLORES[tono] ?? COLORES.normal}`}>{valor}</p>
      {ayuda && <p className="mt-1 text-xs text-slate-500">{ayuda}</p>}
    </div>
  );
}
