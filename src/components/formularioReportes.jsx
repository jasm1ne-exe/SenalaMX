import { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { buscarReportesCercanos, COLUMNAS_REPORTE } from "../lib/reportes";
import AvisoDuplicados from "./AvisoDuplicados";
import VerificacionInvisible from "./VerificacionInvisible";
import { useAuth } from "../context/useAuth";
import { crearSesionAnonima, esperarPase } from "../lib/captcha";
import { subirFoto, validarFoto } from "../lib/fotos";
import Boton from "./ui/Boton";
import Campo from "./ui/Campo";
import { claseControl } from "./ui/clases";

// Hoja inferior (en móvil) o tarjeta flotante (en escritorio) para crear un reporte.
// Se oculta con CSS en vez de desmontarse para no perder lo que ya se escribió.
export default function FormularioReporte({
  position,
  categorias,
  cargandoCategorias,
  errorCategorias,
  abierto,
  onCerrar,
  onReporteCreado,
}) {
  const [categoriaId, setCategoriaId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  // { tipo: "error", mensaje } o null
  const [alerta, setAlerta] = useState(null);
  // false, "foto" (subiendo la imagen) o "datos" (guardando el reporte)
  const [enviando, setEnviando] = useState(false);
  // { archivo, preview } o null
  const [foto, setFoto] = useState(null);

  // Protección contra spam: para reportar hace falta una sesión (cuenta real
  // o anónima). Si no hay ninguna, al abrir el formulario se monta la
  // verificación invisible, que consigue el pase mientras la persona escribe.
  // Al enviar, con ese pase se crea la sesión anónima.
  const { idSesion, cargando: cargandoSesion } = useAuth();
  const faltaSesion = !cargandoSesion && !idSesion;
  const verificacionRef = useRef(null);
  // true si Cloudflare no pudo verificar el navegador (ej. bloqueador de anuncios)
  const [errorVerificacion, setErrorVerificacion] = useState(false);

  // Mientras no se elija otra, se usa la primera categoría
  const categoriaElegida =
    categoriaId || (categorias.length > 0 ? String(categorias[0].id) : "");

  // Reportes abiertos parecidos cerca del pin (posibles duplicados)
  const [cercanos, setCercanos] = useState([]);
  const lat = position[0];
  const lng = position[1];

  // Cada vez que se mueve el pin o se cambia la categoría se buscan reportes
  // parecidos a menos de 100 m. Para no hacer una consulta por cada
  // movimiento al arrastrar el pin, se espera medio segundo: si el pin se
  // vuelve a mover antes, el return cancela el temporizador anterior y
  // empieza otro. Así solo se consulta cuando el pin se queda quieto.
  useEffect(() => {
    if (!abierto || !categoriaElegida) return;
    let cancelado = false;
    const temporizador = setTimeout(() => {
      buscarReportesCercanos(lat, lng, Number(categoriaElegida)).then(({ data, error }) => {
        if (cancelado) return;
        if (error) {
          // Si falla no pasa nada grave: solo no se muestra el aviso
          console.error(error);
          setCercanos([]);
          return;
        }
        setCercanos(data ?? []);
      });
    }, 500);
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [abierto, lat, lng, categoriaElegida]);

  // Al cambiar de categoría, mientras llega la búsqueda nueva, no se muestran
  // los de la categoría anterior
  const duplicados = cercanos.filter((r) => String(r.categoria_id) === categoriaElegida);

  // Libera la URL de la vista previa al cambiar de foto o al desmontar
  useEffect(() => {
    if (!foto) return;
    return () => URL.revokeObjectURL(foto.preview);
  }, [foto]);

  function handleFoto(event) {
    const archivo = event.target.files[0];
    // Permite volver a elegir el mismo archivo después de quitarlo
    event.target.value = "";
    if (!archivo) return;

    const errorFoto = validarFoto(archivo);
    if (errorFoto) {
      setAlerta({ tipo: "error", mensaje: errorFoto });
      return;
    }

    setAlerta(null);
    setFoto({ archivo, preview: URL.createObjectURL(archivo) });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const tituloLimpio = titulo.trim();

    if (!categoriaElegida) {
      setAlerta({ tipo: "error", mensaje: "Selecciona una categoría." });
      return;
    }

    if (tituloLimpio.length < 5 || tituloLimpio.length > 120) {
      setAlerta({
        tipo: "error",
        mensaje: "El título debe tener entre 5 y 120 caracteres.",
      });
      return;
    }

    if (!descripcion.trim()) {
      setAlerta({ tipo: "error", mensaje: "Escribe una descripción." });
      return;
    }

    setAlerta(null);

    // Primera vez que reporta sin cuenta: se crea la sesión anónima
    if (faltaSesion) {
      setEnviando("verificando");
      let pase;
      try {
        pase = await esperarPase(verificacionRef);
      } catch (err) {
        console.error(err);
        setEnviando(false);
        setAlerta({
          tipo: "error",
          mensaje:
            "No pudimos verificar tu navegador. Si usas un bloqueador de anuncios, desactívalo para este sitio y vuelve a intentar.",
        });
        verificacionRef.current?.reset();
        return;
      }

      const { error: errorSesion } = await crearSesionAnonima(pase);
      if (errorSesion) {
        console.error(errorSesion);
        setEnviando(false);
        setAlerta({ tipo: "error", mensaje: "No pudimos verificar tu navegador. Intenta de nuevo." });
        // Cada pase sirve una vez: se pide otro para el siguiente intento
        verificacionRef.current?.reset();
        return;
      }
      // Listo: el cliente de Supabase ya trae la sesión y la subida de la
      // foto y el insert de abajo van con ella
    }

    let fotoPath = null;
    if (foto) {
      setEnviando("foto");
      try {
        // La política del bucket solo permite subir dentro de "reportes/"
        fotoPath = await subirFoto(foto.archivo, "fotos-reportes", "reportes");
      } catch (err) {
        console.error(err);
        setEnviando(false);
        // Una causa posible es el límite de 10 fotos por hora (no se puede
        // distinguir de otros errores, por eso el mensaje menciona las dos)
        setAlerta({
          tipo: "error",
          mensaje:
            "No se pudo subir la foto. Intenta de nuevo; si ya subiste muchas fotos en la última hora, espera un rato.",
        });
        return;
      }
    }

    setEnviando("datos");

    // estado, usuario_id y fechas los llena el trigger de la base de datos.
    // Si este insert falla, la foto ya subida queda huérfana: los usuarios
    // anónimos no pueden borrar del bucket (solo los admins).
    // El id se crea aquí porque los anónimos no pueden leer la tabla
    // reportes, así que el insert no puede devolver la fila guardada.
    const id = crypto.randomUUID();
    const { error } = await supabase.from("reportes").insert({
      id,
      titulo: tituloLimpio,
      descripcion: descripcion.trim(),
      categoria_id: Number(categoriaElegida),
      // PostGIS espera primero la longitud y luego la latitud
      ubicacion: `SRID=4326;POINT(${position[1]} ${position[0]})`,
      foto_path: fotoPath,
    });

    if (error) {
      console.error(error);
      setEnviando(false);
      // El trigger limitar_reportes avisa con "limite_reportes" (10 por hora)
      const porLimite = error.message?.includes("limite_reportes");
      setAlerta({
        tipo: "error",
        mensaje: porLimite
          ? "Enviaste muchos reportes en poco tiempo. Espera un rato e intenta de nuevo."
          : "No se pudo enviar el reporte. Intenta de nuevo.",
      });
      return;
    }

    // Se lee de la vista pública para dibujar el marcador igual que lo verán
    // los demás (ubicación aproximada y sin foto hasta que se revise)
    const { data } = await supabase
      .from("reportes_publicos")
      .select(COLUMNAS_REPORTE)
      .eq("id", id)
      .maybeSingle();

    setEnviando(false);
    setTitulo("");
    setDescripcion("");
    setFoto(null);
    setCercanos([]);

    // El mapa cierra el formulario y avisa que se envió.
    // El reporte ya se guardó; si no se pudo leer, solo no se dibuja el marcador.
    if (data) onReporteCreado?.(data);
    else onCerrar?.();
  }

  let aviso = alerta;
  if (!aviso && errorCategorias) {
    aviso = { tipo: "error", mensaje: "No se pudieron cargar las categorías." };
  }
  if (!aviso && errorVerificacion && faltaSesion) {
    aviso = {
      tipo: "error",
      mensaje:
        "No pudimos verificar tu navegador. Si usas un bloqueador de anuncios, desactívalo para este sitio y recarga la página.",
    };
  }

  return (
    // El contenedor cubre el área del mapa (no toda la pantalla) y pega la tarjeta abajo.
    // pointer-events-none deja tocar el mapa encima del formulario para mover el pin;
    // la tarjeta vuelve a recibir toques con pointer-events-auto.
    <div
      className={`pointer-events-none absolute inset-0 z-[1000] flex-col justify-end sm:inset-4 sm:right-auto sm:w-96 ${
        abierto ? "flex" : "hidden"
      }`}
    >
      <div className="pointer-events-auto max-h-[70%] overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-h-full sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-2 bg-white px-4 pt-3 pb-2 sm:pt-4">
          <div>
            <h2 className="text-lg font-semibold">Nuevo reporte</h2>
            <p className="text-xs text-slate-600">
              Toca el mapa o arrastra el marcador azul para marcar el lugar exacto.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar formulario"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marca-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 px-4 pb-4">
          <Campo id="categoria" etiqueta="Categoría del problema">
            <select
              id="categoria"
              value={categoriaElegida}
              onChange={(e) => setCategoriaId(e.target.value)}
              disabled={cargandoCategorias}
              className={claseControl}
            >
              {cargandoCategorias && <option value="">Cargando...</option>}
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </Campo>

          {/* Va antes del título para que lo vea antes de ponerse a escribir */}
          <AvisoDuplicados reportes={duplicados} />

          <Campo id="titulo" etiqueta="Título" contador={`${titulo.length}/120`}>
            <input
              id="titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={120}
              placeholder="Ej: Bache grande en la calle Hidalgo"
              className={claseControl}
            />
          </Campo>

          <Campo
            id="descripcion"
            etiqueta="Descripción"
            contador={`${descripcion.length}/2000`}
          >
            <textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="Ej: Enfrente de la escuela X, hay muchos baches..."
              className={claseControl}
            />
          </Campo>

          {foto ? (
            <div className="flex items-center gap-3">
              <img
                src={foto.preview}
                alt="Vista previa de la foto"
                className="h-16 w-16 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => setFoto(null)}
                disabled={Boolean(enviando)}
                className="flex items-center gap-1 text-sm text-slate-600 hover:text-red-600 disabled:opacity-60"
              >
                <X className="h-4 w-4" />
                Quitar foto
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600 hover:bg-slate-50 focus-within:ring-2 focus-within:ring-marca-500">
              <ImagePlus className="h-4 w-4" />
              <span>Agregar foto (opcional)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFoto}
                disabled={Boolean(enviando)}
                className="sr-only"
              />
            </label>
          )}
          <p className="text-xs text-slate-500">
            La foto se mostrará en el mapa cuando el municipio revise el reporte.
          </p>

          {aviso && (
            <div role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">
              {aviso.mensaje}
            </div>
          )}

          {/* sticky bottom-0: el botón se queda pegado abajo aunque el formulario haga scroll */}
          <div className="sticky bottom-0 -mx-4 bg-white px-4 pt-2 pb-1">
            <Boton
              type="submit"
              icono={Send}
              cargando={Boolean(enviando)}
              disabled={cargandoCategorias}
            >
              {enviando === "verificando"
                ? "Verificando..."
                : enviando === "foto"
                  ? "Subiendo foto..."
                  : enviando
                    ? "Enviando..."
                    : "Enviar reporte"}
            </Boton>
          </div>

          {/* No se ve nada en pantalla. Solo se monta con el formulario abierto y
              sin sesión; cuando ya hay sesión (anónima o cuenta) desaparece */}
          {abierto && faltaSesion && (
            <VerificacionInvisible
              ref={verificacionRef}
              onError={() => setErrorVerificacion(true)}
            />
          )}
        </form>
      </div>
    </div>
  );
}
