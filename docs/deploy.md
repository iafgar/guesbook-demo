# Despliegue en Cloudflare

La demo se despliega como **un único Worker**: sirve `/api/*` con Hono y el
resto con el build estático del SPA. Así el frontend y la API comparten origen
y no hay que configurar CORS ni cookies cruzadas.

## 1. Instalar y compilar

Desde la raíz del repo:

```bash
npm install
npm run build
```

Esto genera `apps/react-desktop/dist`, que es el directorio que Wrangler
publica como assets.

## 2. Crear la base D1

```bash
cd apps/workers
npx wrangler login
npx wrangler d1 create guesbook-demo
```

Wrangler imprime un `database_id`. Cópialo en
`apps/workers/wrangler.jsonc`, en el bloque `d1_databases`, sustituyendo el
placeholder de ceros.

## 3. Aplicar las migraciones en remoto

Desde la raíz:

```bash
npm run db:migrate:remote
```

Opcional: cargar los mensajes de ejemplo en producción. **Ojo**, el seed borra
todos los mensajes existentes:

```bash
npm run db:seed:remote --workspace guesbook-workers
```

## 4. Configurar el token del webmaster

```bash
cd apps/workers
npx wrangler secret put ADMIN_TOKEN
```

Escribe un token largo. Si no se configura, la API pública funciona pero el
panel `/admin` responde 503.

## 5. Desplegar

Desde la raíz:

```bash
npm run deploy
```

El script compila el SPA y ejecuta `wrangler deploy` en `apps/workers`. Al
terminar, Wrangler imprime la URL del tipo
`https://guesbook-demo.<tu-subdominio>.workers.dev`.

## 6. Comprobar

```bash
BASE_URL=https://guesbook-demo.<tu-subdominio>.workers.dev npm run test:smoke
```

También puedes abrir:

- `https://.../` → libro de visitas.
- `https://.../admin` → panel del webmaster.
- `https://.../api/v1/health` → health check.

## Actualizar la demo

```bash
npm run deploy
```

Si cambia el schema:

```bash
npm run db:migrate:remote
npm run deploy
```

## Logs

```bash
cd apps/workers
npx wrangler tail
```

## Dominio propio

En el dashboard de Cloudflare, entra al Worker → **Settings → Triggers →
Custom Domains** y añade el dominio. Como el Worker sirve también el SPA, no
hace falta tocar nada más.

## Notas

- `wrangler.jsonc` usa `compatibility_date: 2026-06-30` y `wrangler 4.104.0`,
  la misma combinación que `home-af`.
- El binding de assets apunta a `../react-desktop/dist`. Ejecuta `npm run
  build` antes de `wrangler deploy` (el script `npm run deploy` ya lo hace).
- Para desarrollo local, `wrangler dev` también necesita que el directorio
  `dist` exista. Si acabas de clonar el repo, ejecuta `npm run build` una vez.
