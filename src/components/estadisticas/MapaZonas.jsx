import { useEffect } from "react";
import { CircleMarker, MapContainer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import CapaVectorial from "../CapaVectorial";

// Mismos créditos y centro que en Mapa.jsx
const CREDITOS_OPENFREEMAP =
  '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Datos de &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const CENTRO_MAGDALENA = [20.9086744, -103.9815141];

// Color de los círculos (marca-500)
const COLOR_ZONA = "#3056d3";

// Mueve el mapa para que se vean todas las zonas.
// Va dentro del MapContainer porque usa useMap(). Se vuelve a ejecutar
// cuando cambian las zonas (por ejemplo, al cambiar el periodo).
function AjustarVista({ zonas }) {
  const map = useMap();

  useEffect(() => {
    if (zonas.length === 0) return;
    if (zonas.length === 1) {
      map.setView([zonas[0].lat, zonas[0].lng], 15);
      return;
    }
    const puntos = zonas.map((z) => [z.lat, z.lng]);
    map.fitBounds(puntos, { padding: [30, 30], maxZoom: 15 });
  }, [zonas, map]);

  return null;
}

// Mapa con un círculo por zona (cuadros de ~1 km). Entre más reportes, más
// grande el círculo.
// zonas viene de la base de datos: [{ lat, lng, total, abiertos }, ...]
// nota: texto opcional debajo del título
export default function MapaZonas({ zonas, nota }) {
  const lista = zonas ?? [];
  // El más grande sirve de referencia para el tamaño de los demás
  let maximo = 1;
  for (const z of lista) {
    if (z.total > maximo) maximo = z.total;
  }

  // Radio del círculo entre 8 y 30 px.
  // Se usa la raíz cuadrada porque el ojo compara el ÁREA del círculo, no el
  // radio: si una zona tiene 4 veces más reportes, su círculo debe verse
  // 4 veces más grande (área), y para eso el radio crece solo 2 veces.
  function radio(total) {
    return 8 + 22 * Math.sqrt(total / maximo);
  }

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold">Zonas con más reportes</h2>
      <p className="text-sm text-slate-500">
        {nota ?? "Cada círculo agrupa los reportes de un área de ~1 km. Entre más grande, más reportes."}
      </p>

      {lista.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">Todavía no hay zonas con suficientes reportes.</p>
      ) : (
        // isolate: los controles de Leaflet usan z-index altos; así no se
        // ponen encima del encabezado de la página al hacer scroll
        <div className="isolate mt-3 h-80 overflow-hidden rounded-xl">
          <MapContainer
            center={CENTRO_MAGDALENA}
            zoom={13}
            // Sin zoom con la rueda, para que al hacer scroll en la página no se mueva el mapa
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <CapaVectorial
              style="https://tiles.openfreemap.org/styles/positron"
              attribution={CREDITOS_OPENFREEMAP}
            />
            <AjustarVista zonas={lista} />

            {lista.map((z) => (
              <CircleMarker
                key={`${z.lat},${z.lng}`}
                center={[z.lat, z.lng]}
                radius={radio(z.total)}
                pathOptions={{ color: "#ffffff", weight: 2, fillColor: COLOR_ZONA, fillOpacity: 0.55 }}
              >
                {/* Sale al pasar el mouse (o al tocar en celular) */}
                <Tooltip>
                  <strong>{z.total} reportes</strong>
                  <br />
                  {z.abiertos === 0 ? "Todos atendidos" : `${z.abiertos} sin resolver`}
                </Tooltip>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      )}
    </section>
  );
}
