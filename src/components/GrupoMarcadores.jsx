// Agrupa los marcadores que quedan muy juntos en un círculo con un número.
// Usa la librería leaflet.markercluster dentro de react-leaflet.
import { createLayerComponent } from "@react-leaflet/core";
import L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";

// Ícono del grupo: círculo azul de la marca con el número de reportes.
// Entre más reportes, un poco más grande (36, 42 o 48 px).
function crearIconoGrupo(grupo) {
  const cuantos = grupo.getChildCount();
  let tamano = 36;
  if (cuantos >= 10) tamano = 42;
  if (cuantos >= 50) tamano = 48;

  return L.divIcon({
    className: "",
    html: `<span style="display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:${tamano}px;height:${tamano}px;border-radius:9999px;background:#1e3fae;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4);color:white;font-weight:700;font-size:14px;font-family:inherit">${cuantos}</span>`,
    iconSize: [tamano, tamano],
    iconAnchor: [tamano / 2, tamano / 2],
  });
}

// ¿Cómo funciona? Igual que CapaVectorial.jsx, con createLayerComponent:
// 1) crearGrupo crea el grupo de la librería.
// 2) Lo importante es el "contexto" que regresa: le dice a react-leaflet que
//    los <Marker> que vayan DENTRO de <GrupoMarcadores> se agreguen al grupo
//    (layerContainer) en vez de directo al mapa. Así la librería decide
//    cuáles se juntan según el zoom.
function crearGrupo(props, contexto) {
  const grupo = new MarkerClusterGroup({
    iconCreateFunction: crearIconoGrupo,
    // Se juntan los marcadores a menos de 40 px entre sí
    maxClusterRadius: 40,
    // Sin el polígono azul que marca el área del grupo al pasar el mouse
    showCoverageOnHover: false,
    // Si varios reportes están en el MISMO punto (pasa porque la ubicación
    // pública está redondeada a ~100 m), por más que se acerque el mapa no
    // se separan. En ese caso, al tocar el grupo se abren en abanico.
    spiderfyOnMaxZoom: true,
  });
  return { instance: grupo, context: { ...contexto, layerContainer: grupo } };
}

const GrupoMarcadores = createLayerComponent(crearGrupo);

export default GrupoMarcadores;
