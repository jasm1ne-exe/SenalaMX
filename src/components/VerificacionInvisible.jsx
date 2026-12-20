import { Turnstile } from "@marsidev/react-turnstile";

import { CLAVE_TURNSTILE, HAY_CAPTCHA } from "../lib/captcha";

// Verificación "soy humano" que no se ve en pantalla.
// Cloudflare revisa en segundo plano cómo se comporta el navegador y, si todo
// está bien, entrega un "pase" (un texto largo). Ese pase se manda a Supabase
// junto con el login, el registro o la sesión anónima, y Supabase lo valida
// con Cloudflare. Sin pase válido, Supabase rechaza la petición.
//
// Props:
// - onPase(pase): se llama cuando llega un pase. También cuando se renueva
//   solo (cada pase caduca a los 5 minutos y la librería pide otro).
// - onError(): se llama si no se pudo verificar (por ejemplo, un bloqueador
//   de anuncios que bloquea a Cloudflare).
// - ref: opcional. Cada pase sirve UNA sola vez; después de usarlo se llama
//   ref.current.reset() para pedir uno nuevo (por ejemplo, si el login falló
//   por contraseña incorrecta y la persona lo vuelve a intentar).
//
// Si no hay clave en .env.local no se muestra nada y nunca llega pase.
export default function VerificacionInvisible({ onPase, onError, ref }) {
  if (!HAY_CAPTCHA) return null;

  return (
    <Turnstile
      ref={ref}
      siteKey={CLAVE_TURNSTILE}
      // "invisible" no dibuja nada; solo sirve con widgets creados en modo Invisible
      options={{ size: "invisible", language: "es" }}
      onSuccess={onPase}
      onError={onError}
    />
  );
}
