# react-demolition-spinner

Spinner de carga animado: una excavadora demuele un edificio piso por piso, se levanta el polvo, se retiran los escombros, el edificio se reconstruye… y vuelve a empezar.

- SVG + CSS puro, sin dependencias en tiempo de ejecución (solo `react` como peer).
- Tipado con TypeScript, ESM + CJS.
- Compatible con Vite, Next.js (App y Pages Router), CRA, Remix, etc.
- Variante a color o silueta monocromática.

## Instalación

Elige una de estas opciones:

**A. Desde un repositorio Git (recomendado para usarlo en todos tus proyectos)**

```bash
npm install github:TU_USUARIO/react-demolition-spinner
# o con un tag concreto
npm install github:TU_USUARIO/react-demolition-spinner#v1.0.0
```

Al instalar, npm ejecuta el script `prepare`, que compila el paquete automáticamente. Funciona también con repos privados si tu máquina tiene acceso por SSH o token.

**B. Como archivo `.tgz` (sin subir nada a internet)**

```bash
# en la carpeta de este paquete
npm run build
npm pack                      # genera react-demolition-spinner-1.0.0.tgz

# en tu proyecto
npm install ../ruta/react-demolition-spinner-1.0.0.tgz
```

**C. Publicándolo en npm** (público, o privado con un scope como `@tu-org/...`)

```bash
npm login
npm publish
```

> Evita `npm install ../ruta/a/la/carpeta` (enlace simbólico): algunos bundlers resuelven entonces una segunda copia de React desde la carpeta del paquete y aparece el error *Invalid hook call*.

## Uso

Importa los estilos **una sola vez** (por ejemplo en `main.tsx`, `App.tsx` o `app/layout.tsx`):

```tsx
import 'react-demolition-spinner/styles.css';
```

Y usa el componente donde lo necesites:

```tsx
import { DemolitionSpinner } from 'react-demolition-spinner';

export function Pagina({ loading }: { loading: boolean }) {
  if (loading) return <DemolitionSpinner />;
  return <div>…</div>;
}
```

### Ejemplos

```tsx
<DemolitionSpinner size={160} duration={4} />

<DemolitionSpinner label="Procesando pedido" />

<DemolitionSpinner label={false} />               {/* sin texto */}

<DemolitionSpinner
  variant="silhouette"
  style={{ color: '#e8e4dc' }}                    // la silueta usa el color del texto
  colors={{ background: '#16191d' }}              // tu color de fondo, para recortar ventanas
/>

<DemolitionSpinner colors={{ machine: '#e4572e', machineDark: '#a63a1c' }} />

// con Suspense
<Suspense fallback={<DemolitionSpinner />}>
  <Datos />
</Suspense>
```

## Props

| Prop        | Tipo                          | Default      | Descripción |
|-------------|-------------------------------|--------------|-------------|
| `size`      | `number \| string`            | `240`        | Ancho. Un número son px; también acepta `"10rem"`, `"50%"`… |
| `duration`  | `number \| string`            | `5`          | Duración de un ciclo. Un número son segundos. |
| `variant`   | `'color' \| 'silhouette'`     | `'color'`    | Estilo visual. |
| `label`     | `ReactNode`                   | `"Cargando"` | Texto bajo la animación. `false` o `null` lo ocultan. |
| `dots`      | `boolean`                     | `true`       | Puntos animados tras el texto. |
| `ariaLabel` | `string`                      | el `label`   | Texto para lectores de pantalla. |
| `colors`    | `Partial<DemolitionSpinnerColors>` | —       | `machine`, `machineDark`, `metal`, `wheel`, `glass`, `building`, `buildingDark`, `window`, `ground`, `dust`, `background`. |
| `paused`    | `boolean`                     | `false`      | Pausa la animación. |

Además acepta cualquier prop de un `<div>` (`className`, `style`, `id`, `data-*`…), y `ref`.

### Personalizar con CSS

También puedes cambiar las variables CSS desde tus estilos:

```css
.mi-loader {
  --dspin-size: 180px;
  --dspin-dur: 4s;
  --dspin-machine: #e4572e;
}
```

## Accesibilidad

El contenedor tiene `role="status"` y `aria-live="polite"`, y el SVG está oculto para los lectores de pantalla. Si el usuario tiene activada la opción *reducir movimiento*, se quitan el temblor de pantalla y las astillas.

## Desarrollo

```bash
npm install
npm run build      # compila a dist/
npm run dev        # compila en modo watch
npm run typecheck
```

`demo/index.html` es una demo sin React (HTML + `src/styles.css`). Ábrela directamente en el navegador.
