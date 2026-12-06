-- =====================================================================
-- Quitar la protección contra spam (se retomará después)
--
-- Deshace 20261210000000_sesiones_anonimas.sql y
-- 20261211000000_cerrar_spam.sql: todo vuelve a como estaba antes.
-- Esas dos migraciones se conservan en la carpeta porque ya se aplicaron;
-- esta es la que las deshace. Para retomar el anti-spam, se vuelven a
-- aplicar esas dos (junto con el código de la app que manda el captcha).
--
-- Cómo aplicarlo: copia todo este archivo en Supabase > SQL Editor y
-- ejecútalo. Se puede volver a ejecutar sin romper nada.
--
-- ⚠️ ORDEN: primero desactiva el captcha en Supabase (Authentication >
-- Attack Protection), luego aplica este archivo y después se publica la
-- app sin captcha.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Crear reportes: otra vez cualquiera, con o sin sesión
-- ---------------------------------------------------------------------
drop trigger if exists limitar_reportes on public.reportes;
drop function if exists public.limitar_reportes();

drop policy if exists "Usuarios con sesión crean reportes" on public.reportes;
drop policy if exists "Cualquiera puede crear reportes" on public.reportes;

-- Igual que en el esquema inicial
create policy "Cualquiera puede crear reportes"
  on public.reportes for insert to anon, authenticated
  with check (true);  -- el trigger fija estado y usuario_id

grant insert on public.reportes to anon;


-- ---------------------------------------------------------------------
-- 2. Subir fotos: otra vez cualquiera, sin límite por hora
-- ---------------------------------------------------------------------
drop policy if exists "Usuarios con sesión suben fotos de reportes" on storage.objects;
drop policy if exists "Cualquiera sube fotos de reportes" on storage.objects;

-- Igual que en el esquema inicial
create policy "Cualquiera sube fotos de reportes"
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'fotos-reportes'
    and (storage.foldername(name))[1] = 'reportes'
  );

drop function if exists public.fotos_subidas_recientes();


-- ---------------------------------------------------------------------
-- 3. crear_perfil y listar_usuarios como estaban antes
-- ---------------------------------------------------------------------
-- Igual que en el esquema inicial
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, left(new.raw_user_meta_data ->> 'nombre', 80));
  return new;
end;
$$;

revoke execute on function public.crear_perfil() from public, anon, authenticated;

-- Igual que en 20261203000001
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
  order by p.created_at desc;
end;
$$;

revoke execute on function public.listar_usuarios() from public, anon;
grant execute on function public.listar_usuarios() to authenticated;
