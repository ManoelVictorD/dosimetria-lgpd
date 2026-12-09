/**
 * FineGauge.tsx — a "régua da multa": faixa estimada em SVG puro.
 *
 * SVG com atributos (não `style` inline): a CSP do app é restrita
 * (`style-src 'self'`) e barras com largura dinâmica em CSS precisariam de
 * `unsafe-inline` — aqui a largura vive no atributo `width` do SVG.
 *
 * A régua mostra, em escala logarítmica (a faixa vai de centavos a dezenas
 * de milhões): o piso e o teto da faixa estimada, o valor central estimado
 * (marcador) e o teto legal da lei (quando ele corta a faixa).
 */
import { formatBRL } from '../lib/money';

const W = 640;
const H = 118;
const PAD = 8;
const BAR_Y = 46;
const BAR_H = 22;

function logScale(value: number, min: number, max: number): number {
  const lo = Math.log10(Math.max(1, min));
  const hi = Math.log10(Math.max(2, max));
  const v = Math.log10(Math.max(1, value));
  if (hi <= lo) return PAD;
  return PAD + ((v - lo) / (hi - lo)) * (W - PAD * 2);
}

export function FineGauge({
  minCents,
  valueCents,
  maxCents,
  capCents,
}: {
  minCents: number;
  valueCents: number;
  maxCents: number;
  capCents: number;
}) {
  const lo = Math.max(1, Math.min(minCents, valueCents, maxCents) * 0.5);
  const hi = Math.max(maxCents, capCents) * 1.15;
  const xMin = logScale(Math.max(minCents, 1), lo, hi);
  const xVal = logScale(Math.max(valueCents, 1), lo, hi);
  const xMax = logScale(Math.max(maxCents, 1), lo, hi);
  const xCap = logScale(Math.max(capCents, 1), lo, hi);
  const bandX = Math.min(xMin, xMax);
  const bandW = Math.max(2, Math.abs(xMax - xMin));
  // Rótulos nunca cortados: o do teto legal ancora à esquerda da linha
  // quando ela está perto da borda direita; o do valor estimado é
  // travado dentro da régua.
  const capLabelAtRight = xCap <= W - 170;
  const estimatedLabelX = Math.min(Math.max(xVal, 80), W - 80);
  // Se o valor estimado encostar no teto, os dois rótulos de cima se
  // sobrepõem. O do valor vai para a esquerda do marcador — e, se o rótulo
  // do teto já estiver à esquerda (teto perto da borda direita), o do valor
  // desce para uma segunda linha abaixo da régua.
  const estimadoOverlapsCap = Math.abs(xVal - xCap) < 130;
  const estimadoBelow = estimadoOverlapsCap && !capLabelAtRight;
  const estimadoX = estimadoBelow
    ? estimatedLabelX
    : estimadoOverlapsCap
      ? Math.max(xVal - 10, 160)
      : estimatedLabelX;
  const estimadoAnchor = estimadoBelow ? 'middle' : estimadoOverlapsCap ? 'end' : 'middle';
  const estimadoY = estimadoBelow ? BAR_Y + BAR_H + 48 : BAR_Y - 16;

  return (
    <figure className="w-full" role="img" aria-label={`Faixa estimada de ${formatBRL(minCents)} a ${formatBRL(maxCents)}, valor estimado ${formatBRL(valueCents)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="presentation">
        {/* trilho */}
        <rect x={PAD} y={BAR_Y} width={W - PAD * 2} height={BAR_H} rx={11} fill="#f6e3e9" stroke="#e7b7c5" />
        {/* faixa estimada */}
        <rect x={bandX} y={BAR_Y} width={bandW} height={BAR_H} rx={11} fill="#6b1d3a" />
        {/* teto legal */}
        <line x1={xCap} y1={BAR_Y - 12} x2={xCap} y2={BAR_Y + BAR_H + 12} stroke="#8a6d2b" strokeWidth={2} strokeDasharray="5 4" />
        <text
          x={capLabelAtRight ? xCap + 6 : xCap - 6}
          y={BAR_Y - 16}
          fontSize={12}
          fill="#8a6d2b"
          fontWeight={700}
          textAnchor={capLabelAtRight ? 'start' : 'end'}
        >
          teto legal {formatBRL(capCents)}
        </text>
        {/* marcador do valor estimado */}
        <line x1={xVal} y1={BAR_Y - 8} x2={xVal} y2={BAR_Y + BAR_H + 8} stroke="#2b0a14" strokeWidth={3} />
        <circle cx={xVal} cy={BAR_Y + BAR_H / 2} r={7} fill="#2b0a14" stroke="#fff" strokeWidth={2} />
        {/* rótulos */}
        <text x={Math.max(PAD, bandX)} y={BAR_Y + BAR_H + 30} fontSize={13} fill="#5c3342" fontWeight={700}>
          piso {formatBRL(minCents)}
        </text>
        <text x={Math.min(W - PAD, bandX + bandW)} y={BAR_Y + BAR_H + 30} fontSize={13} fill="#5c3342" fontWeight={700} textAnchor="end">
          teto da faixa {formatBRL(maxCents)}
        </text>
        <text x={estimadoX} y={estimadoY} fontSize={13} fill="#2b0a14" fontWeight={700} textAnchor={estimadoAnchor}>
          estimado {formatBRL(valueCents)}
        </text>
      </svg>
      <figcaption className="mt-1 text-center text-xs text-ink-faint">
        Escala logarítmica — a faixa pode ir de centenas de reais a dezenas de milhões. O teto legal corta qualquer valor acima dele.
      </figcaption>
    </figure>
  );
}
