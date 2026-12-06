# ✩ El Libro de Visitas ✩

Demo minimalista de un libro de visitas con estética **web 1.5** (Geocities,
año 2000). Sirve como campo de pruebas para el despliegue de la app real:
usa la misma arquitectura base que `../home-af`.

- **Frontend:** Vite + React 19 + TypeScript, CSS artesanal retro.
- **Backend:** Cloudflare Workers + Hono.
- **Base de datos:** Cloudflare D1 (SQLite) + migraciones.
- **Validación:** Zod compartido entre frontend y backend.
- **Deploy:** un único Worker sirve la API y el build del SPA.

## Estructura

```
apps/
├── packages/ts-shared/   # Schemas Zod compartidos
├── workers/              # API Hono + D1 + Wrangler
└── react-desktop/        # SPA Vite + React
docs/deploy.md            # Paso a paso para Cloudflare
tools/kill-port.sh        # Liberar un puerto en desarrollo
```

## Requisitos

- Node.js 20 o superior.
- Una cuenta de Cloudflare solo si vas a desplegar.

## Desarrollo local

```bash
npm install
npm run db:migrate     # crea la base D1 local
npm run db:seed        # carga 12 mensajes de ejemplo
```

En dos terminales:

```bash
npm run dev:api        # Worker en http://localhost:3000
npm run dev:web        # Vite en http://localhost:5173
```

Abre <http://localhost:5173>. Vite hace proxy de `/api` al Worker, así que todo
funciona como un mismo origen.

El panel del webmaster está en <http://localhost:5173/admin>. El token local es
el valor de `ADMIN_TOKEN` en `apps/workers/.dev.vars` (por defecto
`webmaster-1999`).

> `.dev.vars` está ignorado por git. Si no existe, cópialo desde
> `apps/workers/.dev.vars.example`.

> Si cambias `database_name` o `database_id` en `wrangler.jsonc`, la base local
> se considera otra distinta y aparece vacía. Vuelve a ejecutar
> `npm run db:migrate` y `npm run db:seed`.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev:api` | Worker + D1 local en el puerto 3000 |
| `npm run dev:web` | Vite en el puerto 5173 con proxy a `/api` |
| `npm run build` | Compila el SPA en `apps/react-desktop/dist` |
| `npm run typecheck` | Revisa tipos de backend y frontend |
| `npm run db:migrate` | Aplica migraciones en D1 local |
| `npm run db:seed` | Carga los datos de ejemplo (borra los mensajes actuales) |
| `npm run deploy` | Compila el SPA y despliega el Worker |

Dentro de `apps/workers` también hay:

- `npm run db:reset` → borra la base local, migra y carga el seed.
- `npm run test:smoke` → prueba health, listado, alta y borrado.
- `npm run db:migrate:remote` y `npm run db:seed:remote` → equivalentes en D1
  remoto.

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Comprobación rápida del Worker |
| `GET` | `/api/v1/messages?limit=6&offset=0` | Listado público paginado |
| `POST` | `/api/v1/messages` | Firmar el libro |
| `GET` | `/api/v1/admin/messages` | Listado con emails (requiere token) |
| `DELETE` | `/api/v1/admin/messages/:id` | Borrar un mensaje (requiere token) |

El token se envía como `Authorization: Bearer <ADMIN_TOKEN>`.

## Detalles de la demo

- Los emails nunca se devuelven en la API pública.
- Se guarda un hash de la IP, no la IP, y se usa para limitar spam.
- Honeypot oculto en el formulario para bots.
- La sesión del webmaster vive en `sessionStorage`; no hay usuarios ni cookies.
- Sin fuentes, imágenes ni scripts externos: todo es CSS y SVG local.

Para desplegar, sigue [docs/deploy.md](docs/deploy.md).
