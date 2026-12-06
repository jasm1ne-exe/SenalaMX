import { supabase } from "./supabaseClient";

// Clave pública del widget de Cloudflare Turnstile (va en .env.local).
// La clave SECRETA nunca va aquí: solo en Supabase, que es quien revisa el pase.
export const CLAVE_TURNSTILE = import.meta.env.VITE_TURNSTILE_SITE_KEY;

// true si la app tiene clave de Turnstile. Si no la tiene, los formularios
// no esperan pase y mandan las peticiones sin él (sirve mientras el captcha
// esté apagado en Supabase).
export const HAY_CAPTCHA = Boolean(CLAVE_TURNSTILE);

if (!HAY_CAPTCHA) {
  console.warn(
    "Falta VITE_TURNSTILE_SITE_KEY en .env.local: no se pedirá el captcha. " +
      "Funciona mientras el captcha esté apagado en Supabase."
  );
}

// Crea una sesión anónima de Supabase para quien reporta sin cuenta.
// pase: el pase de Turnstile (o null si no hay captcha configurado).
// La sesión se guarda en el navegador, así que solo se crea la primera vez.
export function crearSesionAnonima(pase) {
  if (pase) {
    return supabase.auth.signInAnonymously({ options: { captchaToken: pase } });
  }
  return supabase.auth.signInAnonymously();
}

// Espera el pase del widget invisible (normalmente ya llegó mientras la
// persona llenaba el formulario). Devuelve null si no hay captcha
// configurado. Lanza un error si no llega en 15 segundos.
export async function esperarPase(verificacionRef) {
  if (!HAY_CAPTCHA) return null;
  if (!verificacionRef.current) throw new Error("La verificación no está lista");
  return verificacionRef.current.getResponsePromise(15000);
}

// Mensaje para cuando falla la verificación (lo usan varios formularios)
export const MENSAJE_ERROR_VERIFICACION =
  "No pudimos verificar tu navegador. Si usas un bloqueador de anuncios, desactívalo para este sitio y vuelve a intentar.";

// true si Supabase rechazó la petición por el captcha
export function esErrorCaptcha(error) {
  return Boolean(error?.message?.toLowerCase().includes("captcha"));
}
