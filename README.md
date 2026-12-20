<div align="center">

<img src="public/favicon.svg" alt="Logo de SeñalaMX: pin de mapa con un signo de exclamación" width="110" />

# SeñalaMX

### Sistema web de gestión y monitoreo de reportes ciudadanos

[![Ver sitio en vivo](https://img.shields.io/badge/Ver%20sitio%20en%20vivo-1e3fae?style=for-the-badge)](https://senalamx.cnpype.workers.dev/)
![Estado: desarrollo congelado](https://img.shields.io/badge/estado-congelado-64748b?style=for-the-badge)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-16a34a?style=for-the-badge)](LICENSE)

![React](https://img.shields.io/badge/React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS%204-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-1C1C1C?style=flat-square&logo=supabase&logoColor=3ECF8E)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)

[Capturas](#capturas) · [Funcionalidades](#funcionalidades) · [Roles](#roles) · [Tecnologías](#tecnologías) · [Correrlo localmente](#cómo-correrlo-localmente) · [Despliegue](#despliegue)

</div>

---

Aplicación web para que los habitantes de un municipio reporten problemas de la vía pública (baches, alumbrado, basura, fugas de agua, etc.) marcando el punto exacto en un mapa. Cada reporte se asigna al departamento del ayuntamiento que le corresponde; los funcionarios de ese departamento le dan seguimiento y, para cerrarlo, mandan evidencia que un administrador aprueba.

El proyecto está pensado inicialmente para **Magdalena, Jalisco (México)**, aunque puede usarse en cualquier municipio.

> [!NOTE]
> **Estado: desarrollo congelado por el momento.** La app sigue en línea y funcionando, pero por ahora no se le están agregando cambios. Ya se pueden crear reportes desde el mapa, consultarlos con su folio, gestionar cuentas, atender reportes por departamento y administrarlo todo desde el panel admin.

## Cómo viaja un reporte

```mermaid
flowchart LR
    A["El ciudadano<br/>marca el problema"] --> B["Se asigna a<br/>su departamento"]
    B --> C["El funcionario<br/>publica avances"]
    C --> D["Pide el cierre<br/>con foto"]
    D --> E{" ¿El admin<br/>lo aprueba?"}
    E -- Sí --> F["Resuelto:<br/>«Así quedó»"]
    E -- No --> C

    classDef ciudadano fill:#dbeafe,stroke:#1e3fae,color:#1e3a8a
    classDef depto fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef admin fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef listo fill:#dcfce7,stroke:#16a34a,color:#14532d
    class A ciudadano
    class B,C,D depto
    class E admin
    class F listo
```

## Demo

Sitio en vivo: **[senalamx.cnpype.workers.dev](https://senalamx.cnpype.workers.dev/)**

## Capturas

<table>
  <tr>
    <td width="72%"><img src="docs/capturas/mapa-escritorio.jpg" alt="Mapa principal en escritorio: panel con categorías y leyenda de estados a la izquierda, y mapa satelital de Magdalena con los marcadores de los reportes" /></td>
    <td width="28%"><img src="docs/capturas/mapa-movil.jpg" alt="Mapa principal en celular, con las categorías arriba y el botón Reportar un problema abajo" /></td>
  </tr>
  <tr>
    <td align="center"><b>Mapa de reportes</b> (escritorio)</td>
    <td align="center"><b>En el celular</b></td>
  </tr>
</table>

<p align="center">
  <img src="docs/capturas/formulario-reporte.jpg" alt="Formulario Nuevo reporte abierto sobre el mapa, con categoría, título, descripción y foto opcional" width="85%" />
  <br />
  <b>Nuevo reporte:</b> se marca el lugar en el mapa y se llena el formulario.
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/capturas/seguimiento.jpg" alt="Seguimiento del folio MGD-0011: reporte resuelto con la foto original, la foto de Así quedó y el historial de cambios" /></td>
    <td width="50%"><img src="docs/capturas/transparencia.png" alt="Página de resultados: tarjetas con reportes recibidos y resueltos, gráfica por mes, galería antes y después y reportes por categoría" /></td>
  </tr>
  <tr>
    <td align="center"><b>Seguimiento por folio</b>, con el «Así quedó» y el historial</td>
    <td align="center"><b>Resultados</b> (<code>/transparencia</code>)</td>
  </tr>
</table>

### Panel administrativo

<table>
  <tr>
    <td width="50%"><img src="docs/capturas/admin-reportes.png" alt="Pestaña Reportes del panel admin: lista de reportes con su categoría, departamento, estado y botón Gestionar, con filtros por departamento y estado" /></td>
    <td width="50%"><img src="docs/capturas/admin-usuarios.png" alt="Pestaña Usuarios del panel admin: buscador y lista de cuentas con selectores de rol y departamento" /></td>
  </tr>
  <tr>
    <td align="center"><b>Reportes</b>, con filtros por departamento y estado</td>
    <td align="center"><b>Usuarios</b>: cambio de rol y departamento <sub>(nombres y correos de ejemplo)</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/capturas/admin-estadisticas.png" alt="Pestaña Estadísticas del panel admin: tarjetas de abiertos, rezago, solicitudes y cierres rechazados, tabla por departamento, reportes abiertos más antiguos, gráficas y mapa de zonas" width="70%" />
  <br />
  <b>Estadísticas</b>: rezago, tabla por departamento y reportes abiertos más antiguos.
</p>

## Funcionalidades

Todas estas ya están **disponibles**:

### Mapa y reportes

- Mapa interactivo (Leaflet) con tres mapas base a elegir: **Claro** y **Calles** (OpenFreeMap) y **Satélite** (Esri, el que sale al abrir), centrado en la ubicación del dispositivo, con un punto predeterminado si no se concede el permiso, y botón **GPS** para volver a buscar la ubicación.
- Marcador que se puede arrastrar (o tocar el mapa) para ajustar la ubicación exacta del problema.
- Formulario de reporte con categoría, título, descripción y **foto opcional**. Mientras se marca el lugar, avisa si ya hay **reportes abiertos de la misma categoría a menos de 100 m** ("¿Es el mismo problema?"), para evitar duplicados; el aviso no impide enviar el reporte.
- Cada reporte recibe un **folio de seguimiento** (por ejemplo `MGD-0007`) que se puede copiar al enviarlo.
- Marcadores con el **ícono y color de su categoría** y un indicador de estado (punto oscuro = en revisión o en proceso, palomita verde = resuelto), con leyenda en la versión de escritorio. Los marcadores muy juntos se **agrupan** en un círculo con el número de reportes; si varios caen en el mismo punto, al tocar el grupo se abren en abanico.
- Filtro de reportes por categoría en el mapa.

### Seguimiento y transparencia

- Página pública `/seguimiento` donde cualquiera, con o sin cuenta, consulta el estado y el historial de su reporte usando el folio.
- Página pública de **resultados** (`/transparencia`, enlace "Ver resultados" en el mapa) para que la ciudadanía vea que reportar sirve: reportes recibidos y resueltos, tiempo típico de resolución y de primera respuesta, gráfica de los últimos 12 meses, reportes por categoría, mapa de zonas con más reportes y una galería **antes y después** con las fotos de los últimos reportes resueltos. Solo muestra números agrupados; por privacidad, el mapa solo dibuja zonas (cuadros de ~1 km) con 3 reportes o más.
- Página de detalle de cada reporte con su **historial** de cambios. El historial dice quién hizo cada paso, sin mostrar nombres de personas: a qué departamento se asignó (o reasignó), los avances de ese departamento, los mensajes de la administración y, al final, que el departamento envió la evidencia y la administración aprobó el cierre.

### Cuentas

- Registro con confirmación por correo, inicio y cierre de sesión, y recuperación de contraseña.
- Los reportes se pueden enviar **con o sin cuenta**; si hay sesión, el reporte queda asociado al usuario.
- Página **Mis reportes** (`/mis-reportes`): la lista de los reportes de la persona con su estado (incluidos los rechazados) y enlace al seguimiento de cada uno, sin tener que anotar folios. Con cuenta se ve desde cualquier dispositivo; quien reporta sin cuenta la ve desde el mismo navegador.

### Departamentos y funcionarios

- **Departamentos del ayuntamiento** (Obras Públicas, Alumbrado Público, Limpia, Agua Potable, Vialidad, Parques y Jardines): cada categoría tiene un departamento y el reporte se asigna solo al crearse. Los de la categoría *Otro* los asigna el admin.
- **Panel del funcionario** (`/funcionario`): lista de los reportes de su departamento, con filtro por estado y aviso de los que esperan aprobación. Desde el detalle del reporte puede:
  - **Publicar un avance**: el reporte pasa a *en proceso* y el ciudadano ve el comentario.
  - **Solicitar el cierre** con una **foto** del trabajo terminado como evidencia (obligatoria). Si el admin la aprueba, esa foto se muestra al público como **"Así quedó"** en el detalle del reporte y en `/seguimiento`.
  - **Proponer el rechazo** (duplicado, no procede…) o indicar que **no es de su departamento**.
  - El funcionario nunca cierra un reporte por su cuenta: todo eso queda como solicitud hasta que un admin la aprueba. Si la rechaza, el funcionario ve el motivo y puede mandar otra.

### Panel administrativo

El panel `/admin` tiene cuatro pestañas:

| Pestaña | Qué se hace ahí |
| --- | --- |
| **Reportes** | Lista con filtros por estado y por departamento. En el detalle se reasigna el departamento y se modera el reporte (marcarlo *en revisión* o rechazarlo). Si el reporte no tiene departamento, el admin lo atiende completo: cambia cualquier estado y publica respuestas. |
| **Solicitudes** | Bandeja de lo que mandaron los funcionarios, con la foto de evidencia, para aprobar o rechazar. |
| **Usuarios** | Buscar cuentas y cambiarles el rol (ciudadano, funcionario o admin) y el departamento. |
| **Estadísticas** | Dónde se atora el trabajo. Reportes abiertos y **rezago** (más de 30 días abiertos), solicitudes por revisar, porcentaje de cierres rechazados, conteo por estado, tabla por departamento (recibidos, resueltos, tiempo típico, abiertos y rezago), los 10 reportes abiertos más antiguos con enlace para atenderlos, y las mismas gráficas de la página pública. Se puede filtrar por periodo (30 días, 90 días, 12 meses o todo). |

### Seguridad y privacidad

- En el mapa público se muestran ubicaciones redondeadas a 3 decimales (100 m aprox.).
- La foto y la dirección solo se muestran cuando el reporte pasa a *en revisión*, *en proceso* o *resuelto*, y los reportes rechazados no aparecen en el mapa.
- Las imágenes se comprimen al subirse para eliminar los metadatos con información sensible (como el GPS).
- Las fotos de evidencia de los funcionarios van en un bucket privado y solo las ven admins y funcionarios; la única que se vuelve pública es la del cierre aprobado de un reporte resuelto.
- **Protección contra spam sin molestar al usuario:** un captcha invisible de Cloudflare Turnstile (no se ve nada en pantalla) protege el envío de reportes, el login, el registro y la recuperación de contraseña. Quien reporta sin cuenta recibe en segundo plano una sesión anónima de Supabase; sin sesión no se pueden crear reportes ni subir fotos, y cada sesión tiene un límite de 10 reportes y 10 fotos por hora.

## Roles

| Rol | Qué puede hacer |
| --- | --- |
| Ciudadano sin cuenta | Ver el mapa, enviar reportes y consultar su folio |
| Ciudadano con cuenta | Lo anterior, y sus reportes quedan ligados a su cuenta y los ve todos en **Mis reportes** |
| Funcionario | Ver los reportes de su departamento en `/funcionario`, publicar avances y mandar solicitudes de cierre (con evidencia), rechazo o devolución |
| Administrador | Entrar al panel `/admin`, reasignar departamentos, aprobar o rechazar las solicitudes de los funcionarios y asignar roles. En los reportes **con departamento** solo modera: marcarlos *en revisión* o rechazarlos; el avance y el cierre son del funcionario. Los reportes **sin departamento** los atiende completos |

> [!TIP]
> Los permisos no dependen solo de la interfaz: la base de datos los revisa con Row Level Security y con funciones de Postgres (`publicar_avance`, `crear_solicitud`, `resolver_solicitud`, `cambiar_rol`...). Por ejemplo, un funcionario no puede marcar un reporte como resuelto ni siquiera desde la consola del navegador.

## Tecnologías

| Tecnología | Para qué se usa |
| --- | --- |
| [React 19](https://react.dev/) + [Vite](https://vite.dev/) | La aplicación y su compilación |
| [Tailwind CSS 4](https://tailwindcss.com/) | Estilos |
| [Leaflet](https://leafletjs.com/) y React-Leaflet | Mapas vectoriales de [OpenFreeMap](https://openfreemap.org/) (dibujados con [MapLibre](https://maplibre.org/)) y fotos satelitales de Esri; los marcadores se agrupan con Leaflet.markercluster |
| [Supabase](https://supabase.com/) | Autenticación, base de datos y almacenamiento de imágenes |
| React Router | Las páginas de la app |
| [Recharts](https://recharts.org/) | Gráficas de estadísticas |
| browser-image-compression | Comprimir las fotos |
| [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) con @marsidev/react-turnstile | Captcha invisible contra spam |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) con Wrangler | Despliegue |

## Cómo correrlo localmente

**1. Clona el repositorio e instala las dependencias:**

```bash
git clone <url-del-repositorio>
cd SenalaMX
npm install
```

**2. Crea un archivo `.env.local` en la raíz con tus datos de Supabase:**

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-clave-publica
VITE_TURNSTILE_SITE_KEY=site-key-de-turnstile
```

Si no pones `VITE_TURNSTILE_SITE_KEY`, la app funciona sin captcha (solo sirve mientras el captcha esté apagado en Supabase).

**3. Prepara la base de datos** con la CLI de Supabase (ya viene en las dependencias, no hay que instalar nada aparte):

```bash
npx supabase login                          # abre el navegador para iniciar sesión
npx supabase link --project-ref <ref>       # <ref> es lo que va antes de .supabase.co en tu URL; pide la contraseña de la base
npm run db:push                             # aplica todas las migraciones de supabase/migrations/ en orden
```

La CLI guarda en la base qué migraciones ya se aplicaron, así que `db:push` solo corre las que faltan.

Para la protección contra spam:

- En Cloudflare › Turnstile crea un widget en modo **Invisible** con los dominios `localhost` y el de tu sitio. La **Site Key** va en `.env.local` (`VITE_TURNSTILE_SITE_KEY`).
- En Supabase › Authentication activa **Allow anonymous sign-ins** y, en **Attack Protection**, activa el captcha con Turnstile pegando la **Secret Key** (nunca va en el código).
- Si instalas desde cero, `db:push` ya deja puestos los límites (`volver_cerrar_spam`), así que activa el captcha y las sesiones anónimas antes de abrir la app a la gente; sin eso nadie puede reportar sin cuenta.

**4. Crea el primer admin:** regístrate en la app y luego ejecuta en el SQL Editor:

```sql
update public.perfiles set rol = 'admin' where id = '<uuid del usuario>';
```

Los demás roles (admins y funcionarios) ya se pueden asignar desde la pestaña **Usuarios** del panel.

**5. Inicia el servidor de desarrollo:**

```bash
npm run dev
```

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la versión final en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` para probarla |
| `npm run lint` | Revisa el código con el linter |
| `npm run iconos` | Genera los íconos PNG de la app (favicon, Android, iPhone) a partir de `public/favicon.svg` |
| `npm run db:nueva -- <nombre>` | Crea un archivo de migración vacío en `supabase/migrations/` |
| `npm run db:estado` | Muestra qué migraciones hay en la carpeta y cuáles ya están en Supabase |
| `npm run db:probar` | Dice qué migraciones se aplicarían, sin aplicar nada |
| `npm run db:push` | Aplica en Supabase las migraciones que faltan |

> [!NOTE]
> `db:nueva` le pone al archivo la fecha y hora de ese momento. Si ya hay migraciones con fecha más adelante (pasó con `20261212000000` y `20261213000000`), la nueva quedaría antes y `db:push` la rechaza: renombra el archivo con una fecha posterior a la última.

### Logo

El logo es un pin de mapa con un signo «!» («aquí hay un problema que señalar») sobre un cuadrado con el azul de la marca (`#1e3fae`). Se diseñó en Figma y vive en `public/favicon.svg`, que se usa como favicon y en el encabezado de la app. Para cambiarlo, edita ese archivo y corre `npm run iconos` para regenerar los demás íconos.

Para compartir el logo o usarlo en infografías hay versiones en PNG con fondo transparente en `docs/logo/`: `logo.png` (solo el ícono, 1024×1024), `logo-con-nombre.png` (ícono + «SeñalaMX» en texto oscuro, para fondos claros) y `logo-con-nombre-blanco.png` (con el texto blanco, para fondos oscuros).

## Estructura del proyecto

```
src/
├── pages/        # Pantallas: Inicio (mapa), Login, Registro, Admin, PanelFuncionario, DetalleReporte, Seguimiento, MisReportes, Transparencia...
├── components/   # Mapa, formularios, marcadores, filtro, historial, solicitudes, usuarios y componentes de UI
│   └── estadisticas/  # Tarjetas, gráficas, mapa de zonas y antes/después (los usan /transparencia y el admin)
├── context/      # Manejo de la sesión del usuario (AuthProvider)
└── lib/          # Cliente de Supabase y funciones para reportes, fotos, funcionarios y estadísticas
public/           # Archivos que se copian tal cual: el logo (favicon.svg) y los íconos de la app
supabase/
├── config.jsonc  # Configuración de la CLI de Supabase
└── migrations/   # Esquema de la base de datos: tablas, vistas, permisos y funciones
```

## Despliegue

El proyecto se publica en Cloudflare (Workers con archivos estáticos, configurado en `wrangler.jsonc`):

```bash
npm run deploy   # = vite build && wrangler deploy
```

La primera vez pide iniciar sesión en Cloudflare con `npx wrangler login`. Las variables de Supabase se toman del `.env.local` al compilar, porque Vite las mete en el código final.

> [!IMPORTANT]
> Si un cambio trae migraciones nuevas, aplícalas en Supabase **antes** de publicar (`npm run db:probar` para revisar y luego `npm run db:push`). La app nueva puede pedir columnas o funciones que todavía no existen.

## Próximos pasos

El desarrollo está **congelado por el momento**, así que estas ideas quedan pendientes para cuando se retome:

- [ ] Panel admin: buscador por título y paginación en la lista de reportes.
- [ ] Notificaciones al ciudadano cuando su reporte cambia de estado, al funcionario cuando le llega un reporte o le responden una solicitud, y al admin cuando hay solicitudes pendientes.
- [ ] Estadísticas por colonia (hoy se agrupan por zonas de ~1 km; haría falta el mapa de colonias del municipio).
- [ ] Resumen de estadísticas de su departamento en el panel del funcionario.

---

<div align="center">

### Autor

Hecho por **Jasmine**

### Licencia

Este proyecto usa la licencia [MIT](LICENSE).

</div>
