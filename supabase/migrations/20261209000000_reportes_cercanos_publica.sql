-- =====================================================================
-- Aviso de posibles duplicados: reportes_cercanos para todos
--
-- Cómo aplicarlo: copia todo este archivo en Supabase > SQL Editor y
-- ejecútalo (después de 20261208000000). Se puede volver a ejecutar sin
-- romper nada.
--
-- reportes_cercanos existe desde el esquema inicial, pero corría con los
-- permisos de quien la llamaba. Desde que la tabla reportes es privada
-- (20261103000000), alguien sin cuenta no veía ningún reporte cercano y un
-- ciudadano con cuenta solo veía los suyos. Ahora corre con permisos de la
-- base de datos (security definer) y solo devuelve datos que ya son
-- públicos en la vista reportes_publicos.
--
-- Privacidad: el mapa público redondea las ubicaciones a 3 decimales
-- (~100 m). Si esta función calculara la distancia con la ubicación exacta,
-- alguien podría preguntarla desde varios puntos y adivinar el lugar exacto
-- del reporte (triangulación). Por eso la distancia se mide desde la
-- ubicación REDONDEADA, la misma que ya muestra el mapa: así no se revela
-- nada nuevo.
-- =====================================================================

-- Se borra la versión vieja porque cambian las columnas que devuelve
-- ("create or replace" no deja cambiar eso).
drop function if exists public.reportes_cercanos(double precision, double precision, integer);
drop function if exists public.reportes_cercanos(double precision, double precision, integer, smallint);

-- p_lat, p_lng: el punto donde se quiere reportar
-- p_radio_m:    radio de búsqueda en metros (de 1 a 200)
-- p_categoria:  si se manda, solo busca reportes de esa categoría
-- Devuelve hasta 5 reportes ABIERTOS, del más cercano al más lejano.
create function public.reportes_cercanos(
  p_lat double precision,
  p_lng double precision,
  p_radio_m integer default 100,
  p_categoria smallint default null
)
returns table (
  id uuid,
  folio text,
  titulo text,
  categoria_id smallint,
  estado public.estado_reporte,
  distancia_m integer,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_punto extensions.geography;
  v_radio integer;
begin
  v_punto := extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography;
  v_radio := least(greatest(coalesce(p_radio_m, 100), 1), 200);

  return query
  select
    c.id,
    c.folio,
    c.titulo,
    c.categoria_id,
    c.estado,
    -- Redondeada a decenas de metros: "a ~40 m"
    (round(c.distancia / 10) * 10)::integer,
    c.created_at
  from (
    select
      r.id, r.folio, r.titulo, r.categoria_id, r.estado, r.created_at,
      -- Distancia desde la ubicación redondeada (la que es pública)
      extensions.st_distance(
        extensions.st_setsrid(
          extensions.st_makepoint(round(r.lng::numeric, 3)::double precision,
                                  round(r.lat::numeric, 3)::double precision),
          4326
        )::extensions.geography,
        v_punto
      ) as distancia
    from public.reportes r
    -- Primer filtro rápido con la ubicación exacta (usa el índice
    -- reportes_ubicacion_idx). Se le suman 100 m de margen porque redondear
    -- a 3 decimales mueve el punto como mucho ~80 m; así no se pierde
    -- ningún reporte que, ya redondeado, sí quede dentro del radio.
    where extensions.st_dwithin(r.ubicacion, v_punto, v_radio + 100)
      and r.estado not in ('resuelto', 'rechazado')
      and (p_categoria is null or r.categoria_id = p_categoria)
  ) c
  -- El filtro de verdad, con la distancia redondeada
  where c.distancia <= v_radio
  order by c.distancia
  limit 5;
end;
$$;

-- Cualquiera puede usarla, con o sin cuenta (el formulario de reporte
-- también funciona sin cuenta)
revoke execute on function public.reportes_cercanos(double precision, double precision, integer, smallint) from public;
grant execute on function public.reportes_cercanos(double precision, double precision, integer, smallint) to anon, authenticated;
