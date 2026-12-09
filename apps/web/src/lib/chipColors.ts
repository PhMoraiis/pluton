/** Cores de um chip de método ou etiqueta: fundo sólido + texto legível. */
export interface ChipColors {
  backgroundColor: string;
  color: string;
}

const LIGHT_TEXT = '#FFFFFF';
/** Mesmo tom do fundo do app (`--color-bg`). */
const DARK_TEXT = '#191919';
/** Mínimo do WCAG AA para texto pequeno. */
const MIN_CONTRAST = 4.5;
const NEUTRAL: ChipColors = { backgroundColor: '#5A5A5A', color: LIGHT_TEXT };
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** Luminância relativa do WCAG 2.x. */
function luminance([r, g, b]: Rgb): number {
  const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Contraste WCAG entre duas cores `#RRGGBB` (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  return ratio(parseHex(a), parseHex(b));
}

/**
 * Fundo na cor salva e texto branco ou quase preto, o de maior contraste. Se nenhum
 * chega a 4,5:1, escurece o fundo só o necessário para o texto branco chegar.
 * Hex inválido (dado antigo) vira um chip neutro legível.
 */
export function chipColors(hex: string): ChipColors {
  if (!HEX_RE.test(hex)) return NEUTRAL;
  const bg = parseHex(hex);
  const light = parseHex(LIGHT_TEXT);
  const lightRatio = ratio(light, bg);
  const darkRatio = ratio(parseHex(DARK_TEXT), bg);
  if (Math.max(lightRatio, darkRatio) >= MIN_CONTRAST) {
    return { backgroundColor: hex, color: lightRatio >= darkRatio ? LIGHT_TEXT : DARK_TEXT };
  }
  for (let t = 0.01; t <= 1; t += 0.01) {
    // Confere o hex já arredondado: é ele que vai para a tela.
    const darker = toHex(bg.map((v) => v * (1 - t)) as Rgb);
    if (ratio(light, parseHex(darker)) >= MIN_CONTRAST) return { backgroundColor: darker, color: LIGHT_TEXT };
  }
  return { backgroundColor: '#000000', color: LIGHT_TEXT };
}
