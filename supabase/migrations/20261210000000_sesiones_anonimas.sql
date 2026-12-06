-- NOTA: esta migración se deshizo con 20261212000000_quitar_antispam.sql
-- (el anti-spam se retomará después). Si instalas desde cero, aplica todas
-- en orden y la de quitar_antispam las deja sin efecto.
-- =====================================================================
-- Sesiones anónimas, parte 1: que no ensucien perfiles ni la lista de usuarios
--
-- Cómo aplicarlo: copia todo este archivo en Supabase > SQL Editor y
-- ejecútalo (después de 20261209000000). Se puede volver a ejecutar sin
-- romper nada. Es seguro aplicarlo ya: no cambia nada de lo que ve la
-- gente en el sitio publicado.
--
-- Contexto: para frenar el spam, quien reporta sin cuenta va a recibir una
-- "sesión anónima" de Supabase (sin correo ni contraseña) después de pasar
-- un captcha invisible. Cada sesión anónima es una fila en auth.users con
-- is_anonymous = true. Esta migración evita que esas filas:
--   * creen un perfil (no tienen nombre ni rol que guardar), y
--   * salgan en la pestaña Usuarios del admin.
-- La parte 2 (cerrar la inserción a quien no tenga sesión y poner límites)
-- va en otra migración que se aplica hasta publicar la app nueva.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. No crear perfil para las sesiones anónimas
-- ---------------------------------------------------------------------
-- Es la misma función del esquema inicial, con el "if" del principio.
-- Sin perfil, es_admin() y es_funcionario() dan falso, que es lo correcto:
-- un anónimo es un ciudadano más.
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_anonymous then
    return new;  -- nuevo: los anónimos no llevan perfil
  end if;

  insert into public.perfiles (id, nombre)
  values (new.id, left(new.raw_user_meta_data ->> 'nombre', 80));
  return new;
end;
$$;

revoke execute on function public.crear_perfil() from public, anon, authenticated;

-- Por si ya se creó alguna sesión anónima antes de aplicar esto
delete from public.perfiles p
using auth.users u
where u.id = p.id
  and u.is_anonymous;


-- ---------------------------------------------------------------------
-- 2. La pestaña Usuarios no muestra sesiones anónimas
-- ---------------------------------------------------------------------
-- Es la misma función de 20261203000001. Con el join a perfiles ya no
-- saldrían (no tienen perfil), pero el filtro lo deja claro y protege por
-- si algún día se les crea uno.
create or replace function public.listar_usuarios()
returns table (
  id uuid,
  nombre text,
  email text,
  rol public.rol_usuario,
  departamento_id smallint,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo los admins pueden ver la lista de usuarios';
  end if;

  return query
  select p.id, p.nombre, u.email::text, p.rol, p.departamento_id, p.created_at
  from public.perfiles p
  join auth.users u on u.id = p.id
  where not u.is_anonymous  -- nuevo
  order by p.created_at desc;
end;
$$;

revoke execute on function public.listar_usuarios() from public, anon;
grant execute on function public.listar_usuarios() to authenticated;
