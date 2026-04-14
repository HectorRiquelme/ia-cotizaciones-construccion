# Asistente de Cotizaciones - Construccion Chile

Asistente automatico de cotizaciones para una empresa de construccion chilena,
construido con **Next.js 14** (App Router) y **Supabase**. Incluye panel de
administracion, tabla de precios editable, historial y metricas.


## Pantallas

![cotizaciones-form](docs/screenshots/cotizaciones-form.png)

![cotizaciones-admin](docs/screenshots/cotizaciones-admin.png)

Autor: **Hector Riquelme** ([@HectorRiquelme](https://github.com/HectorRiquelme))

## Caracteristicas

- Formulario publico para solicitar cotizacion con campos:
  - Tipo de trabajo (ampliacion, remodelacion, obra nueva, terminaciones)
  - Metros cuadrados
  - Material preferido (volcanita, internit, ladrillo, hormigon)
  - Comuna
  - Descripcion adicional
- Generacion de cotizacion detallada a traves de un **servicio LLM Provider**
  configurable, con **fallback deterministico local** para que el proyecto sea
  100% funcional sin credenciales externas.
- Calculo automatico de **subtotales, IVA 19% y total en CLP**.
- Descarga de la cotizacion como **PDF** con `jsPDF` + `jspdf-autotable`.
- Registro en base de datos con **estado** (enviada / aceptada / rechazada).
- **Panel admin** con:
  - Metricas (cotizaciones, conversion, ticket promedio, monto cotizado)
  - Tabla de precios editable en linea
  - Historial de cotizaciones con acciones aceptar/rechazar
- Persistencia con **Supabase** (`@supabase/supabase-js`) o store en memoria
  cuando no esta configurado.
- UI/textos completamente en espanol y contexto chileno (precios 2026).

## Requisitos

- Node.js 18.17+ (recomendado 20 LTS)
- npm (o pnpm / yarn)

## Instalacion

```bash
cd 03_asistente_cotizaciones_construccion
npm install
```

## Configuracion

Copia `.env.local.example` a `.env.local` y completa las variables si deseas
usar Supabase o un proveedor LLM real:

```bash
cp .env.local.example .env.local
```

Variables disponibles:

| Variable | Descripcion |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key de Supabase |
| `LLM_PROVIDER_URL` | Endpoint HTTP del LLM Provider (compatible OpenAI-style) |
| `LLM_PROVIDER_API_KEY` | API key del proveedor |
| `LLM_PROVIDER_MODEL` | Nombre del modelo |

Si no configuras Supabase, la app usara almacenamiento en memoria (persiste
durante la ejecucion del servidor).

Si no configuras el LLM Provider, se usara el **motor deterministico local**
(`lib/cotizadorFallback.ts`) que calcula la cotizacion completa a partir de la
tabla de precios.

## Schema de Supabase

Ejecuta el script `supabase/schema.sql` en el editor SQL de tu proyecto
Supabase para crear las tablas `precios_unitarios` y `cotizaciones` y cargar
la tabla de precios de referencia del mercado chileno 2026.

## Ejecucion

Modo desarrollo:

```bash
npm run dev
```

Luego abre [http://localhost:3000](http://localhost:3000).

- `/` - Formulario publico de cotizacion
- `/admin` - Panel de administracion (precios, historial, metricas)

Build de produccion:

```bash
npm run build
npm start
```

## Estructura del proyecto

```
.
|-- app/
|   |-- api/
|   |   |-- cotizar/route.ts         # POST genera cotizacion
|   |   |-- cotizaciones/route.ts    # GET historial / PATCH estado
|   |   `-- precios/route.ts         # GET/POST/PATCH/DELETE precios
|   |-- admin/page.tsx               # Panel admin
|   |-- globals.css
|   |-- layout.tsx
|   `-- page.tsx                     # Formulario publico
|-- components/
|   `-- CotizacionView.tsx
|-- lib/
|   |-- cotizadorFallback.ts         # Motor deterministico
|   |-- dataAccess.ts                # Capa de datos (Supabase / memoria)
|   |-- format.ts
|   |-- llmService.ts                # Servicio LLM Provider + fallback
|   |-- memoryStore.ts
|   |-- pdf.ts                       # Generacion PDF con jsPDF
|   |-- preciosSeed.ts               # Precios referencia 2026
|   |-- supabaseClient.ts
|   `-- types.ts
|-- supabase/
|   `-- schema.sql                   # Schema + seed SQL
|-- package.json
|-- tailwind.config.ts
|-- tsconfig.json
`-- README.md
```

## Flujo de cotizacion

1. El cliente completa el formulario en `/`.
2. El frontend hace `POST /api/cotizar` con la solicitud.
3. El backend carga la tabla de precios desde Supabase (o memoria) y la envia
   junto con la solicitud al `LLM Provider` configurado.
4. Si el LLM responde con JSON valido se usa ese detalle. Si no, se usa el
   **motor deterministico** local.
5. Se calcula subtotal + IVA 19% = total.
6. La cotizacion se guarda en `cotizaciones` con estado `enviada`.
7. Se muestra en pantalla y puede descargarse como PDF.

## Notas

- Todos los montos estan en pesos chilenos (CLP).
- El IVA aplicado es el 19%.
- Los precios precargados son referenciales del mercado chileno proyectados
  para 2026 y pueden ajustarse libremente desde el panel admin.
