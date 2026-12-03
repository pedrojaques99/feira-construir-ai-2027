# Audit mobile · Máquina Construir Aí 2027

Data: 2026-12-02 · larguras vistas: 360, 390, 430, 768 (Chromium, `check.mjs`).

## Quem chega e o que faz

Alguém da equipe, no celular, quer **gerar uma peça na marca e mandar adiante** (story, post, PNG para o WhatsApp). Os números que mexem são o tempo até a primeira peça exportada e quantas variações a pessoa vê antes de escolher.
Superfície: **espacial**. A peça é o objeto e ganha a maior área. Os controles ficam sóbrios.

## Diagnóstico, do maior para o menor

| # | Problema (390 px) | Por quê | Correção |
|---|---|---|---|
| 1 | A página inteira rola: a peça some da tela enquanto se mexe nos ajustes | O layout empilha peça, barra, parâmetros e formatos e rola tudo junto | **Palco fixo em cima e folha de ajustes embaixo** (3 alturas: espiada, meia, cheia), arrastável pela alça |
| 2 | Arrastar texto ou logo na peça rola a página em vez de mover | O `#stage` não tem `touch-action` | `touch-action:none` no palco do celular |
| 3 | Não dá para criar texto: o duplo clique não existe no iOS | Gesto só de mouse | Duplo toque detectado na mão, mais o botão **+ Texto livre** na aba Texto |
| 4 | Não dá para mudar o tamanho com os dedos: as alças têm 9 px | Alvo de mouse | Pinça com dois dedos no item selecionado e alças de 22 px |
| 5 | Tocar num slider abre o teclado numérico (e o iOS dá zoom) | O toque sem arrastar abre a edição; as fontes de input têm menos de 16 px | No toque: arrastar ajusta e o **duplo toque** digita. Inputs com 16 px no `pointer:coarse` |
| 6 | A barra quebra em 4 linhas, com atalhos de teclado (Espaço, R, A, V) que não servem | Barra de desktop | Topo: desfazer, refazer, medida e Exportar. Barra de ações: semente, Aleatório, Animar, Variações. Os `kbd` saem no toque |
| 7 | Alvos de 22 a 32 px (cores, segmentos, grade de posição, linhas) | Densidade de desktop | Linhas de 42 px, amostras de 30 px e botões de 44 px no `pointer:coarse` |
| 8 | Ações escondidas no hover: apagar salvo, sortear grupo | Toque não tem hover | Visíveis no `hover:none`. Hover "grudado" neutralizado |
| 9 | O menu Exportar é um popover de 276 px ancorado no botão | Desktop | Vira folha de largura cheia, com **Compartilhar imagem** (Web Share com arquivo) para salvar em Fotos ou mandar direto |
| 10 | O vídeo falha no Safari do iPhone | Só tenta WebM | Usa MP4 quando o navegador só grava MP4, com a extensão certa |
| 11 | Variações: 4 colunas ficam minúsculas e não há como fechar | Grade de desktop | 2 colunas e botão de fechar |
| 12 | Lento ao arrastar slider no celular | Cada quadro redesenha as 4 miniaturas de modo, e o drop-shadow refaz o raster durante a animação | Miniaturas com debounce e sombra desligada enquanto anima no celular |
| 13 | Celular deitado: a folha comeria o palco | Altura de 390 px | A folha vira painel lateral direito |
| 14 | Notch e barra home | Sem `safe-area` | `viewport-fit=cover` e `env(safe-area-inset-*)` |

Falso alarme mantido: o detector diz que as miniaturas de modo estão "cobertas" pelo rótulo. Isso é a legenda sobre a imagem, de propósito.

## Arquitetura no celular (≤ 900 px)

```
┌ ↶ ↷      1080 × 1350 px      [Exportar] ┐  topo + safe-area
│                                          │
│              PEÇA (palco fixo)           │  arrastar · duplo toque · pinça
│                                          │
├ ⟳  semente 2027   🎲 Aleatório   ▶   ▦   ┤  ações
├──────────────── ═══ ─────────────────────┤  alça (toque alterna, arrasto ajusta)
│ [Fundo] [Texto] [Logo] [Formatos]        │  uma barra de abas só
│ Brotos Mosaico Híbrido Biofilia          │  (só em Fundo)
│ ▓▓▓▓▓▓▓▓░░░ ondulação            90%     │
└──────────────────────────────────────────┘  safe-area
```

## O que não dá para verificar daqui

- Gestos num iPhone de verdade: duplo toque, pinça e Web Share. O `check.mjs` roda em Chromium.
- Gravação MP4 no Safari do iOS: depende do `canvas.captureStream`.

## Resultado (2026-12-02)

Tudo da tabela acima está implementado em `index.html`. O desktop (≥ 901 px) não mudou.

- `teste-toque.mjs`: **12 de 12** no Chromium emulando um iPhone 13. Uso: `node teste-toque.mjs <pasta>`, com o servidor ligado.
  Cobre: a página não rola, o toque no slider não abre o teclado, o arrasto do slider, as abas, o duplo toque que escreve, a seleção, a pinça, a folha cheia e a volta para meia, o formato story, o menu exportar, as variações, o celular deitado e o console sem erros.
- Achado durante o teste: depois de arrastar um slider, o toque seguinte perdia o clique. Corrigido com `preventDefault` no `touchmove` do arrasto.
- Achado durante o teste: o `mousedown` de compatibilidade do duplo toque tirava o foco do editor e apagava o texto novo. Corrigido engolindo o `touchend`.
- `check.mjs`: sem achados, fora o falso alarme das miniaturas de modo. O axe `target-size` está limpo.
