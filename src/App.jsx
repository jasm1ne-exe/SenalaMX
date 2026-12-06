import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";

import Encabezado from "./components/encabezado";
import RutaAdmin from "./components/RutaAdmin";
import Inicio from "./pages/Inicio";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import RecuperarContrasena from "./pages/RecuperarContrasena";
import NuevaContrasena from "./pages/NuevaContrasena";
import DetalleReporte from "./pages/DetalleReporte";
import Admin from "./pages/Admin";
import Seguimiento from "./pages/Seguimiento";
import RutaFuncionario from "./components/RutaFuncionario";
import PanelFuncionario from "./pages/PanelFuncionario";
import RutaSesion from "./components/RutaSesion";
import MisReportes from "./pages/MisReportes";

// Carga bajo demanda: esta página usa recharts, que es pesado. Con lazy() su
// código se separa en otro archivo y el navegador solo lo descarga cuando
// alguien entra a /transparencia. Así el mapa (que es lo que abre casi todo
// el mundo) carga más rápido.
const Transparencia = lazy(() => import("./pages/Transparencia"));

export default function App() {
  // En el mapa ("/") no va el encabezado porque ahí se usa el panel lateral
  const { pathname } = useLocation();
  const esMapa = pathname === "/";

  return (
    <div className="flex h-svh flex-col">
      {!esMapa && <Encabezado />}

      {/* El mapa ocupa todo el alto disponible; las demás páginas hacen scroll aquí */}
      <main className="relative flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar" element={<RecuperarContrasena />} />
          <Route path="/nueva-contrasena" element={<NuevaContrasena />} />
          <Route path="/reporte/:id" element={<DetalleReporte />} />
          <Route path="/seguimiento" element={<Seguimiento />} />
          {/* Suspense muestra el "Cargando…" mientras se descarga el código de la página */}
          <Route
            path="/transparencia"
            element={
              <Suspense fallback={<p className="p-6 text-sm text-slate-500">Cargando…</p>}>
                <Transparencia />
              </Suspense>
            }
          />
          <Route path="/mis-reportes" element={<RutaSesion><MisReportes /></RutaSesion>} />
          <Route path="/admin" element={<RutaAdmin><Admin /></RutaAdmin>} />
          <Route path="/funcionario" element={<RutaFuncionario><PanelFuncionario /></RutaFuncionario>} />
        </Routes>
      </main>
    </div>
  );
}
