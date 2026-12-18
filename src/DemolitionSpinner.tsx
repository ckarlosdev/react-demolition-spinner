import { forwardRef, useId, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';

export type DemolitionSpinnerColors = {
  /** Cuerpo de la excavadora */
  machine: string;
  /** Detalles oscuros de la excavadora (cucharón, contrapeso) */
  machineDark: string;
  /** Orugas, pernos, escape */
  metal: string;
  wheel: string;
  glass: string;
  building: string;
  buildingDark: string;
  window: string;
  ground: string;
  dust: string;
  /** Color de fondo; en modo silueta se usa para "recortar" ventanas y ruedas */
  background: string;
};

const COLOR_VARS: Record<keyof DemolitionSpinnerColors, string> = {
  machine: '--dspin-machine',
  machineDark: '--dspin-machine-dark',
  metal: '--dspin-metal',
  wheel: '--dspin-wheel',
  glass: '--dspin-glass',
  building: '--dspin-building',
  buildingDark: '--dspin-building-dark',
  window: '--dspin-window',
  ground: '--dspin-ground',
  dust: '--dspin-dust',
  background: '--dspin-bg',
};

export type DemolitionSpinnerProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Ancho del spinner. Número = px. Default: 240 */
  size?: number | string;
  /** Duración de un ciclo completo. Número = segundos. Default: 5 */
  duration?: number | string;
  /** 'color' (default) o 'silhouette' (monocromático, usa el color del texto) */
  variant?: 'color' | 'silhouette';
  /** Texto bajo la animación. `false` o `null` lo oculta. Default: "Cargando" */
  label?: ReactNode;
  /** Mostrar los puntos animados tras el texto. Default: true */
  dots?: boolean;
  /** Texto para lectores de pantalla. Default: el `label` si es texto, si no "Cargando" */
  ariaLabel?: string;
  /** Sobrescribe cualquiera de los colores */
  colors?: Partial<DemolitionSpinnerColors>;
  /** Pausa la animación */
  paused?: boolean;
};

type Piece = { mod: 'l' | 'c' | 'r'; x: number; w: number; winX: number };

const PIECES: Piece[] = [
  { mod: 'l', x: 122, w: 17, winX: 126.5 },
  { mod: 'c', x: 139, w: 16, winX: 143 },
  { mod: 'r', x: 155, w: 17, winX: 159.5 },
];

/** Pisos de abajo hacia arriba: y = borde superior del piso */
const FLOORS = [
  { n: 1, y: 82 },
  { n: 2, y: 64 },
  { n: 3, y: 46 },
] as const;

function toLength(v: number | string) {
  return typeof v === 'number' ? `${v}px` : v;
}

function toTime(v: number | string) {
  return typeof v === 'number' ? `${v}s` : v;
}

export const DemolitionSpinner = forwardRef<HTMLDivElement, DemolitionSpinnerProps>(
  function DemolitionSpinner(
    {
      size,
      duration,
      variant = 'color',
      label = 'Cargando',
      dots = true,
      ariaLabel,
      colors,
      paused = false,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    // id único por instancia para el clipPath (useId puede devolver ":" o "«»")
    const clipId = `dspin-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const vars: Record<string, string> = {};
    if (size != null) vars['--dspin-size'] = toLength(size);
    if (duration != null) vars['--dspin-dur'] = toTime(duration);
    if (colors) {
      for (const key of Object.keys(colors) as (keyof DemolitionSpinnerColors)[]) {
        const value = colors[key];
        if (value) vars[COLOR_VARS[key]] = value;
      }
    }

    const classes = [
      'dspin',
      variant === 'silhouette' && 'dspin--silhouette',
      paused && 'dspin--paused',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const showLabel = label !== false && label !== null && label !== undefined && label !== '';
    const a11yLabel = ariaLabel ?? (typeof label === 'string' && label ? label : 'Cargando');

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-label={a11yLabel}
        {...rest}
        className={classes}
        style={{ ...(vars as CSSProperties), ...style }}
      >
        <svg viewBox="0 0 200 112" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width="200" height="100" />
            </clipPath>
          </defs>

          <g className="dspin-scene">
            {/* Edificio */}
            <g clipPath={`url(#${clipId})`}>
              <g className="dspin-building">
                {FLOORS.map(({ n, y }) => (
                  <g key={n} className={`dspin-floor dspin-floor-${n}`}>
                    {PIECES.map((p) => {
                      const isDoor = n === 1 && p.mod === 'c';
                      return (
                        <g key={p.mod} className={`dspin-piece dspin-piece--${p.mod}`}>
                          <rect className="dspin-wall" x={p.x} y={y} width={p.w} height="18" />
                          {n !== 3 && <rect className="dspin-slab" x={p.x} y={y} width={p.w} height="2" />}
                          {isDoor ? (
                            <rect className="dspin-win" x={p.winX} y={y + 6} width="8" height="12" />
                          ) : (
                            <rect className="dspin-win" x={p.winX} y={y + 5} width="8" height="8" />
                          )}
                        </g>
                      );
                    })}
                    {n === 3 && (
                      <g className="dspin-piece dspin-piece--roof">
                        <rect className="dspin-slab" x="120" y="42" width="54" height="4" rx="1" />
                        <rect className="dspin-slab" x="128" y="34" width="10" height="8" rx="1.5" />
                        <rect className="dspin-slab" x="161" y="32" width="1.6" height="10" />
                      </g>
                    )}
                  </g>
                ))}
              </g>
            </g>

            {/* Escombros */}
            <path
              className="dspin-rubble"
              d="M110,100 Q116,94 124,95 L129,90 L135,93 Q142,86 149,91 L155,88 L161,93 Q169,91 176,96 L184,100 Z"
            />

            {/* Excavadora */}
            <g className="dspin-excavator">
              <g className="dspin-smoke">
                <circle cx="20.5" cy="54" r="2.4" />
                <circle cx="20.5" cy="54" r="2.4" />
              </g>

              <rect className="dspin-metal" x="14" y="88" width="60" height="12" rx="6" />
              <circle className="dspin-wheel" cx="21" cy="94" r="3.2" />
              <circle className="dspin-wheel" cx="32" cy="94" r="2.6" />
              <circle className="dspin-wheel" cx="44" cy="94" r="2.6" />
              <circle className="dspin-wheel" cx="56" cy="94" r="2.6" />
              <circle className="dspin-wheel" cx="67" cy="94" r="3.2" />

              <rect className="dspin-machine-dark" x="24" y="83" width="42" height="6" />
              <rect className="dspin-metal" x="19" y="57" width="3" height="10" rx="1" />
              <path className="dspin-machine" d="M16,70 Q16,66 20,66 H66 Q70,66 70,70 V83 H16 Z" />
              <rect className="dspin-machine-dark" x="16" y="75" width="10" height="8" />

              <path className="dspin-machine" d="M28,66 V46 Q28,44 30,44 H44 L52,57 V66 Z" />
              <path className="dspin-glass" d="M31,47.5 H43 L49,57.5 V62 H31 Z" />

              <g className="dspin-boom">
                <path className="dspin-arm" d="M58,70 Q68,40 92,38" />
                <path className="dspin-rod" d="M63,60 L79,44" />
                <g className="dspin-stick">
                  <path className="dspin-arm dspin-arm--thin" d="M92,38 L106,68" />
                  <g className="dspin-bucket">
                    <path
                      className="dspin-machine-dark"
                      d="M104,63 L113,65 L119,75 L121,78.5 L117.5,78.2 L118,80 L109,80 Q101,76 104,63 Z"
                    />
                    <circle className="dspin-pin" cx="106" cy="68" r="1.6" />
                  </g>
                  <circle className="dspin-pin" cx="92" cy="38" r="2" />
                </g>
                <circle className="dspin-pin" cx="58" cy="70" r="2.2" />
              </g>
            </g>

            {/* Suelo */}
            <rect className="dspin-ground" x="0" y="100" width="200" height="4" rx="2" />

            {/* Polvo y astillas del impacto */}
            <g className="dspin-hit">
              <g className="dspin-puff">
                <circle cx="0" cy="0" r="6" />
                <circle cx="-7" cy="3" r="5" />
                <circle cx="7" cy="2" r="5" />
                <circle cx="-3" cy="-5" r="4" />
                <circle cx="4" cy="-4" r="4" />
              </g>
              <g className="dspin-chips">
                <rect x="-1.2" y="-1.2" width="2.4" height="2.4" />
                <rect x="-1.2" y="-1.2" width="2.4" height="2.4" />
                <rect x="-1.5" y="-1.5" width="3" height="3" />
                <rect x="-1.2" y="-1.2" width="2.4" height="2.4" />
                <rect x="-1" y="-1" width="2" height="2" />
              </g>
            </g>

            {/* Nube de polvo final */}
            <g className="dspin-dust-big">
              <circle cx="0" cy="0" r="14" />
              <circle cx="-16" cy="4" r="10" />
              <circle cx="16" cy="4" r="10" />
              <circle cx="-8" cy="-8" r="9" />
              <circle cx="9" cy="-7" r="9" />
            </g>
          </g>
        </svg>

        {showLabel && (
          <p className="dspin-label">
            {label}
            {dots && (
              <>
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </>
            )}
          </p>
        )}
      </div>
    );
  },
);
