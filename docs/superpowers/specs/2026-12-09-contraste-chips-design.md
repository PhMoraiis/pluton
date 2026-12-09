# Contraste dos chips de etiquetas e métodos — Design (curto)

**Data:** 2026-12-09 · **Status:** aprovado pelo usuário

## Intenção

Os chips de método de pagamento e de etiqueta ficam apagados no tema escuro. Hoje o texto usa a própria cor do chip sobre um fundo dessa cor a 20% (`${color}33`), em cima de `#202020`. Medido pelo WCAG, o contraste fica entre 1,4:1 e 5,2:1, e a maioria está abaixo de 2,6:1. As cores iniciais e as importadas são as cores escuras que o Notion usa como **fundo** de etiqueta, e aqui elas viraram **cor do texto**. O usuário quer os textos legíveis. O escopo é só os chips; os textos cinza do app ficam como estão (resposta do usuário).

## Abordagens

O usuário comparou as opções num mockup com as cores reais.

| Abordagem | Trade-off | Decisão |
|---|---|---|
| A. Mesmo visual, texto clareado até ≥ 4,5:1 | Muda pouco a aparência | Descartada |
| **B. Fundo sólido na cor, texto branco ou quase preto (como o Notion)** | Mais marcante; algumas cores médias ficam no limite | **Escolhida pelo usuário** |
| C. Chip neutro com bolinha colorida | Máxima legibilidade, mas a cor pesa menos | Descartada |

## Comportamento

1. O chip usa `backgroundColor` = cor salva. O texto é `#FFFFFF` ou `#191919` (o fundo do app), o que tiver maior contraste WCAG com o fundo.
2. **Garantia de ≥ 4,5:1:** se nenhum dos dois textos atinge 4,5:1, o fundo é escurecido (misturado com preto) no menor passo que faz o texto branco atingir 4,5:1. Hoje isso afeta só o Vermelho do seletor (`#E03E3E`, que dá 4,26:1 com branco).
3. **Uma função única** calcula as cores do chip a partir do hex salvo, usada em:
   - `MethodTag` (tabela, cartões, Histórico e Métodos nas Configurações);
   - `TagChips` (tabela, cartões e Histórico);
   - a lista de Etiquetas em `settings/TagsSection.tsx`.
4. **Não muda:**
   - as cores salvas no banco (é só renderização);
   - o seletor de cores e as bolinhas do `TagPicker`, que não têm texto;
   - o selo "Salário";
   - os demais textos cinza.

## Decisões do Claude

- Texto em branco puro (`#FFFFFF`), não o `--color-ink` (branco a 81%), para ganhar contraste.
- Uma cor que não passa é corrigida escurecendo o fundo, não trocando a cor.
- Teste unitário: todas as cores das duas paletas (`NOTION_COLORS` da API, usadas nas contas e na importação, e `PALETTE` do seletor) atingem ≥ 4,5:1. Inclui também casos extremos: branco puro, preto puro e um hex inválido, que deve cair num chip neutro legível sem quebrar.

## Fora do escopo

- Textos cinza do app (`--color-muted`).
- Migrar ou trocar as cores salvas.
- Tema claro (o app só tem tema escuro).

## Deixado para o builder

- Nome e local exatos da função (sugestão: `apps/web/src/lib/chipColors.ts`).
- Se o cálculo usa `useMemo`. O custo é desprezível.
