import { useRef, useState } from "react";
import { Link, Navigate } from "react-router";

import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";
import Boton from "../components/ui/Boton";
import Campo from "../components/ui/Campo";
import TarjetaAcceso from "../components/ui/TarjetaAcceso";
import { claseControl } from "../components/ui/clases";
import VerificacionInvisible from "../components/VerificacionInvisible";
import { esErrorCaptcha, esperarPase, MENSAJE_ERROR_VERIFICACION } from "../lib/captcha";

export default function Login() {
  const { user, cargandoPerfil, esFuncionario } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  // Verificación invisible contra bots (ver VerificacionInvisible.jsx)
  const verificacionRef = useRef(null);

  // Ya con sesión (y perfil cargado): el funcionario va a sus reportes, los demás al mapa
  if (user && !cargandoPerfil) {
    return <Navigate to={esFuncionario ? "/funcionario" : "/"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setEnviando(true);

    let pase;
    try {
      pase = await esperarPase(verificacionRef);
    } catch (err) {
      console.error(err);
      setEnviando(false);
      setError(MENSAJE_ERROR_VERIFICACION);
      verificacionRef.current?.reset();
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
      options: { captchaToken: pase ?? undefined },
    });

    setEnviando(false);
    // El pase ya se usó: se pide otro por si hay que volver a intentar
    verificacionRef.current?.reset();

    if (error) {
      if (esErrorCaptcha(error)) setError(MENSAJE_ERROR_VERIFICACION);
      else if (error.message === "Email not confirmed") setError("Primero confirma tu correo con el enlace que te enviamos.");
      else setError("Correo o contraseña incorrectos.");
    }
    // Si salió bien, AuthProvider recibe SIGNED_IN y <Navigate> redirige
  }

  return (
    <TarjetaAcceso titulo="Iniciar sesión" subtitulo="Entra para dar seguimiento a tus reportes.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Campo id="email" etiqueta="Correo">
          <input
            id="email" type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className={claseControl}
          />
        </Campo>
        <Campo id="password" etiqueta="Contraseña">
          <input
            id="password" type="password" required autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className={claseControl}
          />
        </Campo>

        <div className="text-right">
          <Link to="/recuperar" className="text-sm font-medium text-marca-700 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}

        <Boton type="submit" cargando={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </Boton>

        {/* No se ve nada en pantalla */}
        <VerificacionInvisible ref={verificacionRef} />


        <p className="text-center text-sm text-slate-600">
          ¿No tienes cuenta? <Link to="/registro" className="font-medium text-marca-700 hover:underline">Regístrate</Link>
        </p>
      </form>
    </TarjetaAcceso>
  );
}
