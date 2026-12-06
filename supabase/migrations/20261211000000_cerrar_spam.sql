-- NOTA: esta migración se deshizo con 20261212000000_quitar_antispam.sql
-- (el anti-spam se retomará después). Si instalas desde cero, aplica todas
-- en orden y la de quitar_antispam las deja sin efecto.
-- =====================================================================
-- Sesiones anónimas, parte 2: cerrar la puerta al spam
--
-- ⚠️ NO LO APLIQUES HASTA PUBLICAR LA APP NUEVA (paso 8 del plan).
-- La app vieja manda los reportes sin sesión; si aplicas esto antes, en el
-- sitio publicado nadie podría reportar sin cuenta hasta que publiques.
--
-- Orden correcto:
--   1. npm run deploy (la app nueva crea una sesión anónima al reportar)
--   2. Activar el captcha en Supabase (Authentication > Attack Protection)
--   3. Aplicar este archivo en Supabase > SQL Editor
-- Se puede volver a ejecutar sin romper nada.
--
-- Qué cambia:
--   * Para crear reportes o subir fotos hace falta una sesión: una cuenta
--     real o la sesión anónima que la app crea después del captcha
--     invisible. Antes cualquiera podía hacerlo sin nada.
--   * Cada sesión puede crear como mucho 10 reportes y subir 10 fotos por
--     hora. Ninguna persona real llega a eso; un script sí.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Crear reportes: solo con sesión
-- ---------------------------------------------------------------------
-- "authenticated" incluye las sesiones anónimas de Supabase; "anon" es
-- quien no tiene ninguna sesión.
drop policy if exists "Cualquiera puede crear reportes" on public.reportes;
drop policy if exists "Usuarios con sesión crean reportes" on public.reportes;

create policy "Usuarios con sesión crean reportes"
  on public.reportes for insert to authenticated
  with check (true);  -- el trigger proteger_campos_reporte fija estado, usuario_id, etc.

-- Además del RLS, se le quita el permiso a nivel tabla
revoke insert on public.reportes from anon;


-- ---------------------------------------------------------------------
-- 2. Límite: 10 reportes por hora por sesión
-- ---------------------------------------------------------------------
-- Cuenta los reportes que esta misma sesión creó en la última hora (usa
-- el índice reportes_usuario_idx). Los admins no tienen límite.
create or replace function public.limitar_reportes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recientes int;
begin
  if auth.uid() is null or public.es_admin() then
    return new;
  end if;

  select count(*)
  into v_recientes
  from public.reportes r
  where r.usuario_id = auth.uid()
    and r.created_at > now() - interval '1 hour';

  if v_recientes >= 10 then
    -- La app busca la palabra "limite_reportes" para mostrar un mensaje claro
    raise exception 'limite_reportes: Enviaste muchos reportes en poco tiempo. Intenta más tarde.';
  end if;

  return new;
end;
$$;

revoke execute on function public.limitar_reportes() from public, anon, authenticated;

drop trigger if exists limitar_reportes on public.reportes;
create trigger limitar_reportes
  before insert on public.reportes
  for each row execute function public.limitar_reportes();


-- ---------------------------------------------------------------------
-- 3. Subir fotos: solo con sesión y máximo 10 por hora
-- ---------------------------------------------------------------------
-- Cuántas fotos subió esta sesión en la última hora. Es security definer
-- porque nadie tiene permiso de leer storage.objects de este bucket (así
-- nadie puede listar las fotos); la función sí puede contarlas.
-- owner_id es el id de quien subió el archivo (Supabase lo llena solo).
create or replace function public.fotos_subidas_recientes()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from storage.objects o
  where o.bucket_id = 'fotos-reportes'
    and o.owner_id = auth.uid()::text
    and o.created_at > now() - interval '1 hour';
$$;

revoke execute on function public.fotos_subidas_recientes() from public, anon;
grant execute on function public.fotos_subidas_recientes() to authenticated;

drop policy if exists "Cualquiera sube fotos de reportes" on storage.objects;
drop policy if exists "Usuarios con sesión suben fotos de reportes" on storage.objects;

create policy "Usuarios con sesión suben fotos de reportes"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'fotos-reportes'
    and (storage.foldername(name))[1] = 'reportes'
    and public.fotos_subidas_recientes() < 10
  );
