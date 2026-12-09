import { describe, expect, test } from 'vitest';
import { chipColors, contrastRatio } from '../lib/chipColors';

// Cores que podem estar salvas: `NOTION_COLORS` da API (métodos iniciais e importados,
// apps/api/src/payment-method-defaults.ts), a `PALETTE` do seletor (lib/palette.ts) e a
// etiqueta "Assinatura" (#D9730D, também na PALETTE).
const SAVED_COLORS = [
  '#5A5A5A', '#603B2C', '#854C1D', '#89632A', '#2B593F', '#28456C', '#492F64', '#69314C', '#6E3630',
  '#9B9A97', '#64473A', '#D9730D', '#DFAB01', '#0F7B6C', '#0B6E99', '#6940A5', '#E03E3E',
];

describe('chipColors', () => {
  test.each(SAVED_COLORS)('%s atinge 4,5:1', (hex) => {
    const r = chipColors(hex);
    expect(contrastRatio(r.color, r.backgroundColor)).toBeGreaterThanOrEqual(4.5);
  });

  test('cor escura mantém o fundo e usa texto branco', () => {
    expect(chipColors('#492F64')).toEqual({ backgroundColor: '#492F64', color: '#FFFFFF' });
  });

  test('cor clara mantém o fundo e usa texto escuro', () => {
    expect(chipColors('#DFAB01')).toEqual({ backgroundColor: '#DFAB01', color: '#191919' });
  });

  test('vermelho do seletor escurece o fundo só o necessário', () => {
    const r = chipColors('#E03E3E');
    expect(r.color).toBe('#FFFFFF');
    expect(r.backgroundColor).not.toBe('#E03E3E');
    const ratio = contrastRatio(r.color, r.backgroundColor);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(ratio).toBeLessThan(4.8);
  });

  test('minúsculas dão o mesmo resultado', () => {
    expect(chipColors('#e03e3e')).toEqual(chipColors('#E03E3E'));
  });

  test('extremos: branco usa texto escuro, preto usa texto claro', () => {
    expect(chipColors('#FFFFFF').color).toBe('#191919');
    expect(chipColors('#000000').color).toBe('#FFFFFF');
  });

  test('garantia vale para o hex devolvido (arredondado), não só para o cálculo interno', () => {
    // #8C7D58 passava de 4,5:1 antes do arredondamento e caía para 4,47:1 no hex devolvido.
    const r = chipColors('#8C7D58');
    expect(contrastRatio(r.color, r.backgroundColor)).toBeGreaterThanOrEqual(4.5);
  });

  test('varredura do espaço de cores: todo resultado atinge 4,5:1', () => {
    const failures: string[] = [];
    const step = 0x07;
    for (let r = 0; r <= 0xff; r += step) {
      for (let g = 0; g <= 0xff; g += step) {
        for (let b = 0; b <= 0xff; b += step) {
          const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
          const out = chipColors(hex);
          if (contrastRatio(out.color, out.backgroundColor) < 4.5) failures.push(hex);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  test.each(['', 'red', '#12345'])('hex inválido (%j) cai no chip neutro', (hex) => {
    expect(chipColors(hex)).toEqual({ backgroundColor: '#5A5A5A', color: '#FFFFFF' });
  });
});

describe('contrastRatio', () => {
  test('valores de referência do WCAG', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
  });
});
