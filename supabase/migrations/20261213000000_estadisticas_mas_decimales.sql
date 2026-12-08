-- =====================================================================
-- Estadísticas: más decimales en los tiempos
--
-- Cómo aplicarlo: copia todo este archivo en Supabase > SQL Editor y
-- ejecútalo (después de 20261212000000). Se puede volver a ejecutar sin
-- romper nada.
--
-- El problema: en 20261208000000_estadisticas.sql los tiempos se
-- redondeaban a 1 decimal. En días eso es de 0.1 en 0.1 = 2.4 horas, así
-- que un reporte resuelto en 11 minutos (0.0076 días) quedaba en 0.0 y la
-- página decía "Tiempo típico para resolver: 0 min". Todo lo que tardaba
-- menos de ~1.2 horas salía como 0.
--
-- El arreglo: las funciones quedan IGUALES, solo cambia el redondeo:
--   * Tiempos en días (dias_resolucion): 3 decimales (de ~1.4 min en ~1.4 min).
--   * Tiempos en horas (horas_primera_respuesta, horas_revision):
--     2 decimales (de ~0.6 min en ~0.6 min).
-- Los nombres de los campos del JSON no cambian, así que la app sigue
-- funcionando igual aunque esta migración todavía no se aplique.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 2. Estadísticas públicas (página /transparencia)
-- ---------------------------------------------------------------------
create or replace function public.estadisticas_publicas(p_dias int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz;
  v_totales jsonb;
  v_por_mes jsonb;
  v_por_categoria jsonb;
  v_zonas jsonb;
begin
  -- Desde qué fecha se cuentan los reportes
  if p_dias is null or p_dias <= 0 then
    v_desde := '-infinity';
  else
    v_desde := now() - make_interval(days => p_dias);
  end if;

  -- Números generales. El % resuelto no cuenta los rechazados (duplicados
  -- o reportes inválidos), porque esos no eran trabajo pendiente.
  select jsonb_build_object(
    'recibidos', count(*),
    'resueltos', count(*) filter (where t.estado = 'resuelto'),
    'en_atencion', count(*) filter (where t.estado not in ('resuelto', 'rechazado')),
    'porcentaje_resuelto', round(
      100.0 * count(*) filter (where t.estado = 'resuelto')
      / nullif(count(*) filter (where t.estado <> 'rechazado'), 0)
    ),
    'dias_resolucion', round((
      percentile_cont(0.5) within group (
        order by extract(epoch from (t.resuelto_at - t.created_at)) / 86400
      )
    )::numeric, 3),
    'horas_primera_respuesta', round((
      percentile_cont(0.5) within group (
        order by extract(epoch from (t.primera_respuesta - t.created_at)) / 3600
      )
    )::numeric, 2)
  )
  into v_totales
  from public.tiempos_reporte t
  where t.created_at >= v_desde;
  -- (percentile_cont ignora los null: los reportes sin resolver o sin
  -- respuesta no cuentan para la mediana)

  -- Tendencia: recibidos y resueltos de cada uno de los últimos 12 meses.
  -- "resueltos" se cuenta por el mes en que se resolvió.
  select jsonb_agg(
    jsonb_build_object(
      'mes', to_char(m.mes, 'YYYY-MM'),
      'recibidos', (select count(*) from public.tiempos_reporte t
                     where t.created_at >= m.mes
                       and t.created_at < m.mes + interval '1 month'),
      'resueltos', (select count(*) from public.tiempos_reporte t
                     where t.resuelto_at >= m.mes
                       and t.resuelto_at < m.mes + interval '1 month')
    )
    order by m.mes
  )
  into v_por_mes
  from generate_series(
    date_trunc('month', now()) - interval '11 months',
    date_trunc('month', now()),
    interval '1 month'
  ) as m(mes);

  -- Por categoría, de la que tiene más reportes a la que tiene menos
  select coalesce(jsonb_agg(fila order by (fila->>'total')::int desc), '[]'::jsonb)
  into v_por_categoria
  from (
    select jsonb_build_object(
      'nombre', c.nombre,
      'color', c.color,
      'total', count(*),
      'resueltos', count(*) filter (where t.estado = 'resuelto')
    ) as fila
    from public.tiempos_reporte t
    join public.categorias c on c.id = t.categoria_id
    where t.created_at >= v_desde
    group by c.id, c.nombre, c.color
  ) x;

  -- Zonas: se redondea la ubicación a 2 decimales (cuadros de ~1 km) y se
  -- cuentan los reportes de cada cuadro. Por privacidad solo salen los
  -- cuadros con 3 reportes o más, así no se puede ubicar a una persona.
  select coalesce(jsonb_agg(fila order by (fila->>'total')::int desc), '[]'::jsonb)
  into v_zonas
  from (
    select jsonb_build_object(
      'lat', round(t.lat::numeric, 2),
      'lng', round(t.lng::numeric, 2),
      'total', count(*),
      'abiertos', count(*) filter (where t.estado not in ('resuelto', 'rechazado'))
    ) as fila
    from public.tiempos_reporte t
    where t.created_at >= v_desde
      and t.estado <> 'rechazado'
    group by round(t.lat::numeric, 2), round(t.lng::numeric, 2)
    having count(*) >= 3
    order by count(*) desc
    limit 50
  ) x;

  return jsonb_build_object(
    'totales', v_totales,
    'por_mes', v_por_mes,
    'por_categoria', v_por_categoria,
    'zonas', v_zonas
  );
end;
$$;

-- Cualquiera puede verlas, con o sin cuenta
revoke execute on function public.estadisticas_publicas(int) from public;
grant execute on function public.estadisticas_publicas(int) to anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. Estadísticas del admin (pestaña "Estadísticas" en /admin)
-- ---------------------------------------------------------------------
-- Devuelve todo lo de estadisticas_publicas y además datos para detectar
-- dónde se atora el trabajo.
--
-- Ojo con p_dias: hay datos "del periodo" y datos "de hoy".
--   * Del periodo (solo reportes creados en los últimos p_dias días):
--     totales, categorías, zonas, por_estado, y en cada departamento el
--     total, los resueltos y el tiempo de resolución.
--   * De hoy (sin importar p_dias): los abiertos y el rezago de cada
--     departamento, las solicitudes pendientes y la lista de rezago.
--     Si se filtraran por periodo, con "últimos 30 días" el rezago (más de
--     30 días abierto) siempre saldría en 0.
--
-- El operador || junta dos JSON: los campos del segundo se agregan al
-- primero, y si un campo se repite (como "zonas") gana el del segundo.
create or replace function public.estadisticas_admin(p_dias int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz;
  v_base jsonb;
  v_por_estado jsonb;
  v_sin_departamento int;
  v_hoy jsonb;
  v_por_departamento jsonb;
  v_solicitudes jsonb;
  v_rezago jsonb;
  v_zonas jsonb;
begin
  if not public.es_admin() then
    raise exception 'Solo los admins pueden ver estas estadísticas';
  end if;

  if p_dias is null or p_dias <= 0 then
    v_desde := '-infinity';
  else
    v_desde := now() - make_interval(days => p_dias);
  end if;

  -- Lo mismo que ve el público (totales, por mes, por categoría)
  v_base := public.estadisticas_publicas(p_dias);

  -- Cuántos reportes hay en cada estado, ej: {"pendiente": 4, "resuelto": 10}
  -- jsonb_object_agg arma un objeto {clave: valor} con una fila por estado.
  select coalesce(jsonb_object_agg(x.estado, x.n), '{}'::jsonb)
  into v_por_estado
  from (
    select t.estado, count(*) as n
    from public.tiempos_reporte t
    where t.created_at >= v_desde
    group by t.estado
  ) x;

  -- Reportes abiertos que nadie tiene asignados (hoy)
  select count(*)
  into v_sin_departamento
  from public.reportes r
  where r.departamento_id is null
    and r.estado not in ('resuelto', 'rechazado');

  -- Todos los abiertos de hoy y cuántos llevan más de 30 días (con o sin
  -- departamento). Para las tarjetas de arriba de la pestaña.
  select jsonb_build_object(
    'abiertos', count(*),
    'rezago', count(*) filter (where r.created_at < now() - interval '30 days')
  )
  into v_hoy
  from public.reportes r
  where r.estado not in ('resuelto', 'rechazado');

  -- Cada departamento, primero los que tienen más rezago.
  -- Es left join para que un departamento sin reportes salga con 0.
  select coalesce(jsonb_agg(fila order by (fila->>'rezago')::int desc,
                                          (fila->>'abiertos')::int desc), '[]'::jsonb)
  into v_por_departamento
  from (
    select jsonb_build_object(
      'id', d.id,
      'nombre', d.nombre,
      -- del periodo
      'total', count(t.id) filter (where t.created_at >= v_desde),
      'resueltos', count(t.id) filter (where t.created_at >= v_desde and t.estado = 'resuelto'),
      'dias_resolucion', round((
        percentile_cont(0.5) within group (
          order by case when t.created_at >= v_desde
                        then extract(epoch from (t.resuelto_at - t.created_at)) / 86400
                   end
        )
      )::numeric, 3),
      -- de hoy
      'abiertos', count(t.id) filter (where t.estado not in ('resuelto', 'rechazado')),
      'rezago', count(t.id) filter (where t.estado not in ('resuelto', 'rechazado')
                                      and t.created_at < now() - interval '30 days')
    ) as fila
    from public.departamentos d
    left join public.tiempos_reporte t on t.departamento_id = d.id
    where d.activo
    group by d.id, d.nombre
  ) x;

  -- Solicitudes de los funcionarios.
  --   * pendientes: las que esperan al admin hoy.
  --   * horas_revision: mediana de lo que tarda el admin en contestar.
  --   * porcentaje_cierres_rechazados: de los cierres que el admin revisó,
  --     cuántos devolvió (mide la calidad de la evidencia). No cuenta los
  --     que el sistema rechazó solo porque el reporte ya se había cerrado.
  select jsonb_build_object(
    'pendientes', (select count(*) from public.solicitudes s where s.estado = 'pendiente'),
    'horas_revision', round((
      percentile_cont(0.5) within group (
        order by extract(epoch from (s.revisado_at - s.created_at)) / 3600
      )
    )::numeric, 2),
    'porcentaje_cierres_rechazados', round(
      100.0 * count(*) filter (where s.tipo = 'cierre' and s.estado = 'rechazada')
      / nullif(count(*) filter (where s.tipo = 'cierre'), 0)
    )
  )
  into v_solicitudes
  from public.solicitudes s
  where s.estado <> 'pendiente'
    and s.created_at >= v_desde
    and s.respuesta_admin is distinct from 'El reporte se cerró antes de revisar esta solicitud';

  -- Los 10 reportes abiertos más viejos (de hoy)
  select coalesce(jsonb_agg(fila order by (fila->>'dias')::numeric desc), '[]'::jsonb)
  into v_rezago
  from (
    select jsonb_build_object(
      'id', r.id,
      'folio', r.folio,
      'titulo', r.titulo,
      'estado', r.estado,
      'departamento', d.nombre,
      'dias', floor(extract(epoch from (now() - r.created_at)) / 86400)
    ) as fila
    from public.reportes r
    left join public.departamentos d on d.id = r.departamento_id
    where r.estado not in ('resuelto', 'rechazado')
    order by r.created_at
    limit 10
  ) x;

  -- Zonas sin el mínimo de 3 reportes (el admin ya puede ver todo)
  select coalesce(jsonb_agg(fila order by (fila->>'total')::int desc), '[]'::jsonb)
  into v_zonas
  from (
    select jsonb_build_object(
      'lat', round(t.lat::numeric, 2),
      'lng', round(t.lng::numeric, 2),
      'total', count(*),
      'abiertos', count(*) filter (where t.estado not in ('resuelto', 'rechazado'))
    ) as fila
    from public.tiempos_reporte t
    where t.created_at >= v_desde
      and t.estado <> 'rechazado'
    group by round(t.lat::numeric, 2), round(t.lng::numeric, 2)
    order by count(*) desc
    limit 100
  ) x;

  return v_base || jsonb_build_object(
    'zonas', v_zonas,
    'por_estado', v_por_estado,
    'sin_departamento', v_sin_departamento,
    'hoy', v_hoy,
    'por_departamento', v_por_departamento,
    'solicitudes', v_solicitudes,
    'rezago', v_rezago
  );
end;
$$;

-- Solo usuarios con sesión (y adentro se revisa que sea admin)
revoke execute on function public.estadisticas_admin(int) from public, anon;
grant execute on function public.estadisticas_admin(int) to authenticated;
