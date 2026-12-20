import { Navigate } from "react-router";
import { LoaderCircle } from "lucide-react";

import { useAuth } from "../context/useAuth";

// Envuelve las páginas que necesitan una sesión: cuenta real (cualquier rol)
// o sesión anónima (la que se crea al reportar sin cuenta).
// Es como RutaAdmin, pero sin revisar el rol.
export default function RutaSesion({ children }) {
  const { idSesion, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="flex justify-center py-16">
        <LoaderCircle className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }
  if (!idSesion) return <Navigate to="/login" replace />;
  return children;
}
