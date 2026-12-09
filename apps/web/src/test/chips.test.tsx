import type { PaymentMethodDTO, TagDTO } from '@pluton/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { MethodTag } from '../components/MethodTag';
import { TagChips } from '../components/TagChips';

afterEach(cleanup);

const card: PaymentMethodDTO = {
  id: 'm-card',
  name: 'Cartão de crédito',
  color: '#492F64',
  sortOrder: 1,
  chargeNextMonth: true,
};
const subscription: TagDTO = { id: 't1', name: 'Assinatura', color: '#D9730D', sortOrder: 0, system: 'SUBSCRIPTION' };

test('MethodTag pinta o fundo com a cor e usa texto branco', () => {
  render(<MethodTag method={card} />);
  const chip = screen.getByText('Cartão de crédito');
  expect(chip.style.backgroundColor).toBe('rgb(73, 47, 100)');
  expect(chip.style.color).toBe('rgb(255, 255, 255)');
});

test('TagChips usa texto escuro em cor clara', () => {
  render(<TagChips tagIds={['t1']} tags={new Map([['t1', subscription]])} />);
  const chip = screen.getByText('Assinatura');
  expect(chip.style.backgroundColor).toBe('rgb(217, 115, 13)');
  expect(chip.style.color).toBe('rgb(25, 25, 25)');
});

test('MethodTag sem método continua mostrando "—"', () => {
  render(<MethodTag method={undefined} />);
  expect(screen.getByText('—')).toBeTruthy();
});
