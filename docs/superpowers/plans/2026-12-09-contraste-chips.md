# Contraste dos chips — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chips de método e de etiqueta com fundo sólido na cor e texto branco ou quase preto, sempre com contraste ≥ 4,5:1.

**Architecture:** Uma função pura `chipColors(hex)` em `apps/web/src/lib/chipColors.ts` calcula `{ backgroundColor, color }` pelo contraste WCAG. `MethodTag`, `TagChips` e a lista de Etiquetas das Configurações passam a usá-la. Nada muda na API nem no banco.

**Tech Stack:** React 19 + Tailwind v4 + vitest/Testing Library (apps/web).

**Spec:** `docs/superpowers/specs/2026-12-09-contraste-chips-design.md`. Leia antes.

## Global Constraints

- Texto claro: `#FFFFFF`. Texto escuro: `#191919` (o `--color-bg` do app). Contraste mínimo: **4,5:1**, pela fórmula de luminância relativa do WCAG 2.x (sRGB linearizado com limiar 0,03928; `(L1 + 0.05) / (L2 + 0.05)`).
- Escolha do texto: o de **maior** contraste com o fundo. Se nenhum atinge 4,5:1, escurece o fundo (cada canal × `(1 − t)`, com `t` subindo em passos de 0,01) até o texto `#FFFFFF` atingir 4,5:1.
- Hex inválido (não casa `/^#[0-9A-Fa-f]{6}$/`): chip neutro `{ backgroundColor: '#5A5A5A', color: '#FFFFFF' }`.
- Só renderização: não mexa nas cores salvas, na API, no `ColorPicker`, nas bolinhas do `TagPicker`, no `SalaryBadge` nem no `--color-muted`.
- Não leia nem escreva `.env*` e não leia `dados_notion_pluton/`. Não faça stage de `.env.example` nem de `.superpowers/`. Faça stage por caminho explícito.
- `pnpm typecheck` e `pnpm test` na raiz, com o prefixo `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/pluton` (o `.env` da raiz pode apontar para produção). Commit em inglês (Conventional Commits) terminando com a linha `Co-Authored-By` do modelo que escreveu o código.

## Review Focus

1. **Cor que não passa com nenhum dos dois textos** (`#E03E3E`): o fundo escurece só o necessário, ficando entre 4,5:1 e 4,8:1, e o texto é branco. Teste na Task 1.
2. **Hex em minúsculas** (`#e03e3e`) dá o mesmo resultado que em maiúsculas. Teste na Task 1.
3. **Hex inválido ou vazio**, vindo de um dado antigo: não quebra e cai no chip neutro legível. Teste na Task 1.
4. **Extremos:** `#FFFFFF` usa texto escuro e `#000000` usa texto claro. Teste na Task 1.
5. **Todos os pontos de uso** trocados: nenhum `${…}33` sobra nos componentes. Teste e verificação na Task 2.

---

### Task 1: `chipColors` e `contrastRatio`

**Files:**
- Create: `apps/web/src/lib/chipColors.ts`
- Test: `apps/web/src/test/chip-colors.test.ts`

**Interfaces:**
- Produces:
  - `export interface ChipColors { backgroundColor: string; color: string }`
  - `export function chipColors(hex: string): ChipColors`: o `backgroundColor` devolvido é o hex de entrada quando não precisa escurecer, ou o hex escurecido em maiúsculas (`#RRGGBB`).
  - `export function contrastRatio(a: string, b: string): number`: dois hex `#RRGGBB`.

- [ ] **Step 1: Testes que falham** em `chip-colors.test.ts`.
  - `todas as cores das paletas atingem 4,5:1`, para cada hex da lista abaixo: `contrastRatio(r.color, r.backgroundColor) >= 4.5`.
    - `NOTION_COLORS` da API: `#5A5A5A`, `#603B2C`, `#854C1D`, `#89632A`, `#2B593F`, `#28456C`, `#492F64`, `#69314C`, `#6E3630`;
    - `PALETTE` do seletor: `#9B9A97`, `#64473A`, `#D9730D`, `#DFAB01`, `#0F7B6C`, `#0B6E99`, `#6940A5`, `#E03E3E`;
    - a etiqueta "Assinatura": `#D9730D`.
    - Copie a lista no teste, com um comentário dizendo de onde ela vem.
  - `cor escura mantém o fundo e usa texto branco`: `chipColors('#492F64')` → `{ backgroundColor: '#492F64', color: '#FFFFFF' }`.
  - `cor clara mantém o fundo e usa texto escuro`: `chipColors('#DFAB01')` → `{ backgroundColor: '#DFAB01', color: '#191919' }`.
  - `vermelho do seletor escurece o fundo só o necessário`: `chipColors('#E03E3E')`:
    - `color` é `'#FFFFFF'`;
    - `backgroundColor` não é `'#E03E3E'`;
    - o contraste entre os dois fica em `>= 4.5` e `< 4.8`.
  - `minúsculas dão o mesmo resultado`: `chipColors('#e03e3e')` dá o mesmo que `chipColors('#E03E3E')`.
  - `extremos`: `chipColors('#FFFFFF').color === '#191919'` e `chipColors('#000000').color === '#FFFFFF'`.
  - `hex inválido cai no chip neutro`: para `''`, `'red'` e `'#12345'`, o resultado é `{ backgroundColor: '#5A5A5A', color: '#FFFFFF' }`.
  - `contrastRatio` de referência:
    - `contrastRatio('#FFFFFF', '#000000')` ≈ `21` (`toBeCloseTo(21, 1)`);
    - `contrastRatio('#FFFFFF', '#FFFFFF')` ≈ `1`.
- [ ] **Step 2:** `pnpm --filter @pluton/web exec vitest run src/test/chip-colors.test.ts`. Esperado: FAIL, porque o módulo ainda não existe.
- [ ] **Step 3:** Implementar `chipColors.ts` conforme as Global Constraints, com comentários curtos em português, como no resto de `lib/`.
- [ ] **Step 4:** Verificar que o teste passa, e que typecheck e testes da raiz estão verdes.
- [ ] **Step 5:** Commit `feat(web): compute readable chip colors`.

---

### Task 2: Usar `chipColors` nos chips

**Files:**
- Modify: `apps/web/src/components/MethodTag.tsx`: `style={chipColors(method.color)}`.
- Modify: `apps/web/src/components/TagChips.tsx`: `style={chipColors(t.color)}`.
- Modify: `apps/web/src/components/settings/TagsSection.tsx` (chip da lista, por volta da linha 73): `style={chipColors(t.color)}`.
- Test: `apps/web/src/test/chip-colors.test.tsx` (novo, de componente). Ajuste testes existentes só se algum verificar o estilo antigo.

**Interfaces:**
- Consumes: `chipColors(hex): ChipColors` (Task 1).

- [ ] **Step 1: Testes que falham** em `chip-colors.test.tsx`. O jsdom normaliza o hex para `rgb(...)`.
  - `MethodTag pinta o fundo com a cor e usa texto branco`: com método `{ color: '#492F64', name: 'Cartão de crédito', … }`, `screen.getByText('Cartão de crédito')` tem `style.backgroundColor === 'rgb(73, 47, 100)'` e `style.color === 'rgb(255, 255, 255)'`.
  - `TagChips usa texto escuro em cor clara`: com a etiqueta `{ id: 't1', name: 'Assinatura', color: '#D9730D', sortOrder: 0, system: 'SUBSCRIPTION' }` e `tagIds ['t1']`, o chip tem `style.backgroundColor === 'rgb(217, 115, 13)'` e `style.color === 'rgb(25, 25, 25)'`.
  - `MethodTag sem método continua mostrando "—"`.
- [ ] **Step 2:** Rodar o novo teste. Esperado: FAIL, porque o estilo ainda é o antigo.
- [ ] **Step 3:** Trocar os três pontos de uso.
- [ ] **Step 4:** `grep -rn '33\`' apps/web/src --include='*.tsx'` não deve achar mais nenhum `${…}33` de chip. typecheck, testes da raiz e `pnpm --filter @pluton/web build` verdes.
- [ ] **Step 5:** Commit `feat(web): solid, readable tag and method chips`.

---

## Depois das tasks

PR para `main`. O merge dispara o deploy. Não há migração, então o backup no R2 não é necessário. A revisão humana por pares continua obrigatória pela política do Instituto. Depois do deploy, recarregue o PWA (Cmd+Shift+R no Mac; no iPhone, feche e abra o app).
