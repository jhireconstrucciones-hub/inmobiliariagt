# Gabriela Turco — Servicios Inmobiliarios (CPI 6976)

Sitio web + panel de administración (`/admin`) para Gabriela Turco Servicios Inmobiliarios (La Puerta, Río Primero, Córdoba).
Astro + Tailwind, alojado en **Netlify**, fotos en **Cloudinary (gratis)**. **Sin Supabase.**

## Cómo funciona (y por qué no gasta créditos)

En Netlify, lo que gasta créditos es cada **deploy a producción (15 créditos)**. El plan gratis trae 300/mes.

- Las propiedades y los mensajes se guardan en **Netlify Blobs** (almacenamiento incluido en Netlify).
- Cuando Gabriela carga o edita una propiedad desde `/admin`, **no hay deploy**: se guarda en Blobs
  y se limpia la caché del sitio, así el cambio aparece al instante.
- Las páginas públicas quedan en caché del CDN hasta el próximo cambio, así casi no se ejecutan funciones.
- Las fotos se suben directo del navegador a Cloudinary (se comprimen antes, ~300–500 KB c/u).

Solo gastás un deploy cuando **vos** cambiás el código y lo mandás a `main`.

## Puesta en marcha

### 1. Cloudinary
1. Creá una cuenta gratis en cloudinary.com y copiá el **Cloud name** del Dashboard.
2. Settings → Upload → Upload presets → **Add upload preset**: nombre `inmo-gt`, Signing mode **Unsigned**,
   carpeta `inmo-gt`. Guardar.

### 2. GitHub + Netlify
1. Subí este proyecto a un repo de GitHub.
2. En Netlify: **Add new project → Import from Git** → elegí el repo. El build ya está configurado (`netlify.toml`).
3. En **Project configuration → Environment variables** cargá:

| Variable | Valor |
|---|---|
| `ADMIN_EMAIL` | turcogabriela489@gmail.com |
| `ADMIN_PASSWORD` | la contraseña que va a usar Gabriela |
| `ADMIN_SECRET` | texto largo al azar (`openssl rand -hex 32`) |
| `PUBLIC_CLOUDINARY_CLOUD_NAME` | tu cloud name |
| `PUBLIC_CLOUDINARY_UPLOAD_PRESET` | `inmo-gt` |
| `SECRETS_SCAN_OMIT_KEYS` | `PUBLIC_CLOUDINARY_CLOUD_NAME,PUBLIC_CLOUDINARY_UPLOAD_PRESET` |

4. Deploy. Los proyectos nuevos de Netlify arrancan privados: publicalo desde el panel del proyecto.
5. Entrá a `https://TU-SITIO.netlify.app/login` con el email y la contraseña de arriba.

> Para cambiar la contraseña: editá `ADMIN_PASSWORD` en Netlify y hacé "Trigger deploy" (1 deploy).

## Trabajar en el código sin gastar créditos

- **Probá en local**: `npm install` → copiá `.env.example` a `.env` y completalo → `npm run dev`
  (Blobs funciona en local, con datos de prueba separados de producción).
- **Previews gratis**: trabajá en una rama `dev` y pusheá ahí. Netlify hace *branch deploys* y *deploy previews*
  gratis (activalos en Project configuration → Build & deploy → Branches and deploy contexts → Branch deploys: All).
  Le podés pasar ese link a la clienta para que vea los cambios.
- **Producción**: cuando esté todo listo, mergeás `dev` → `main`. Juntá varios cambios en un solo merge:
  cada merge a `main` = 1 deploy = 15 créditos.

## Datos de la inmobiliaria

Todo está en `src/config.js` (nombre, teléfono, WhatsApp, email, dirección, Instagram).
El logo es `public/logo.png` (fondo transparente). Los colores de marca (naranja) están en `src/styles/global.css`.

## Estructura

- `src/lib/db.js` — lectura/escritura en Netlify Blobs + limpieza de caché.
- `src/lib/auth.js` — login del panel (cookie firmada, sin servicios externos).
- `src/pages/api/` — endpoints: `login`, `propiedades`, `consultas`.
- `src/pages/admin.astro` — panel (alta/edición/baja de propiedades y mensajes de contacto).
