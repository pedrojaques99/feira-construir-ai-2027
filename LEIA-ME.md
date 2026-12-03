# Máquina Procedural · Feira Construir Aí 2027

Gera fundos e layouts para os materiais da feira com o conceito e a paleta 2027 (Figma `q8rmZxMxgGJphX7zMzEOdc`, nós 115-637 e 115-638).

## Abrir
Dê dois cliques em `abrir-maquina.bat`, ou abra o `index.html` direto no Chrome. Precisa de internet para a fonte Funnel Sans (variável, pesos 300 a 800) e os ícones (Lucide via CDN). O motor fica em `engine.js` e a interface em `index.html`.

## Geradores
| Modo | De onde vem | O que gera |
|---|---|---|
| **Brotos** | banner de barras verticais (Figma 111:6911) | A gramática exata do banner. São hastes alternando duas cores (lima #ADB850 e folha #53792B no par original), cada uma com 4 camadas translúcidas: a original, uma deslocada meia coluna, essa mesma deslocada para baixo e uma cheia mais abaixo, com o degradê invertido. As faixas claras nascem da sobreposição. Cada haste cresce até encostar no texto ou no logo. |
| **Mosaico** | referência com grid e colunas de letras | Grid de blocos nas cores da paleta, presos às bordas e à foto, com pilhas de letras C-O-N-S-T-R-U-I-R e uma área para foto (upload). |
| **Híbrido** | Brotos + Mosaico | As hastes crescem alinhadas à grade do mosaico e, acima da ponta, se desfazem em blocos soltos que rareiam com a distância. As pilhas de letras ocupam o céu vazio. |
| **Copa** | Híbrido + árvore | Uma árvore grande na grade de células, inspirada na coluna-árvore: as nervuras sobem pelo fuste, abrem em taça e sustentam uma cúpula de folhas em blocos. Fica onde cabe inteira, passa por trás do que é opaco (blocos, ícones, faixas) e protege logo e texto solto, perto dos quais as folhas rareiam. Se o logo fecha o caminho do fuste, a copa brota rente ao chão. **Célula:** a forma pode ser Quadrado, Vertical, Horizontal ou Misto (padrão: fuste e galhos em ripas verticais, folhas em ripas que alternam de direção por região), para fugir do cubo da edição 2025. As ripas juntam células vizinhas do mesmo tipo, com comprimento (2 a 10 células) e vão ajustáveis. Cada célula ou ripa leva o degradê linear das barras da marca: a cor no alto, clareando para baixo. O slider **brilho** dosa o degradê. Controles da árvore: tamanho (0,3× a 1,8×), tamanho da célula (0,4× a 3×), posição (Auto ou Manual, com horizontal e altura da copa), bosque (0 = uma árvore), abertura, galhos, anéis, folhagem, blocos soltos e alcance. **Animações:** Vento, Crescer, Respirar, Seiva, Folhas (caindo), Montar e Giro. Na velocidade padrão (0,60×) todas, menos o Giro, fecham o laço em 8 s, a duração do vídeo. |
| **Abertura** | vinheta de abertura (Canteiro/abertura) | Uma vinheta de 8 s. As hastes em degradê entram alternando de cima e de baixo. Depois, a faixa central se abre em pixels, com quadrados soltos na borda, e o logo surge no meio, subindo e se revelando de baixo para cima. Ao fim, o movimento acalma. Parada, a peça mostra o quadro final. O logo é o da aba Logo (variação e cores) e fica sempre no centro, do tamanho da faixa. Ao entrar no modo, a animação toca e o título sai (volta na aba Texto). Controles: **Hastes** (pixels na largura, entrada: alternando, de cima, de baixo ou aleatório; comprimento dos segmentos; balanço), **Faixa e logo** (altura, posição, forma orgânica de 0 = reta a 2, pixels soltos, tamanho do logo), **Tempo** (velocidade, em que 1× fecha o laço em 8 s; quadro parado, o momento que aparece pausado e sai no PNG e no SVG) e **Cor** (cor da faixa e tons das hastes: Verdes, Lavanda, Claros, Escuros). |

## Selos de data e local

Iguais aos componentes "Data" e "Expocentro Local" do Figma 2027 (nó 212:225): bloco Névoa (#D4DCCC), texto Mata Atlântica (#2C4A2C) em Funnel Sans Bold e ícone num quadrado Broto (#C9CE9C), com cantos quase retos para acompanhar as células.
- **Na máquina:** a linha de apoio vira selos por padrão. Separe os itens com `·`; no local, o que vem antes da `|` sai em negrito. Para voltar à linha antiga, use **data e local → Linha** na aba Texto.
- **No kit:** todo bloco de data e local usa o mesmo selo.
- **Tamanho:** os selos acompanham o título e crescem sozinhos em peças largas (testeira, outdoor, tapume). O controle **tamanho dos selos** ajusta à mão.

## Base do logo (aba Logo → Base)

Para o logo não se perder no pattern ou na foto, ele ganha um bloco liso na grade, da cor dos blocos do título; a cor do logo se ajusta ao bloco. Padrão **Sem**: pela marca, o logo fica solto sobre área lisa (regra do Figma 2027). **Bloco** força a base; **Auto** liga no estilo Blocos.

## Céu (aba Fundo → Cor)

O fundo vira um degradê como os da seção Fundos do Figma 2027 (220:2119): escuro onde as hastes não chegam e mais claro onde elas nascem. Padrão 70%; em 0 volta a cor chapada. Não vale no Mosaico nem na Abertura.
- **No código:** `Maquina.selo(tipo, texto, x, y, corpo)` desenha um selo (tipo `data` ou `local`).

## Camadas (aba Camadas)

Lista tudo o que está na peça, da frente para trás: textos livres, linha de apoio, título, logo, frame, fotos nas colunas, pattern, foto de fundo e cor do fundo.
- **Reordenar:** arraste a linha. A ordem vale para o que fica na frente na peça (textos, logo, frame). O fundo (fotos nas colunas, pattern, foto de fundo, cor) fica sempre por baixo.
- **Selecionar:** clique na linha ou na peça; a camada acende nos dois lugares. **Shift** (ou Cmd/Ctrl) soma camadas: arrastar, setas, +/− e apagar valem para todas.
- **Troca rápida:** a miniatura abre as opções logo abaixo da linha, sem trocar de aba: cor do fundo, cor do bloco do título, versão e cores do logo, foto e tom do frame e da foto de fundo, fotos e Reposicionar das colunas, gerador do pattern.
- **Olho:** mostra ou esconde a camada sem perder nada. Escondida, ela também não reserva espaço.
- **Quadrado tracejado (desvio):** liga ou desliga o desvio do pattern em volta daquela camada. Por padrão o pattern passa por trás do título, da linha de apoio, do logo e dos textos, e desvia só do frame.
- **Folga do desvio:** quanto espaço o pattern deixa em volta das camadas com desvio ligado.
- **Lixeira:** remove a camada. **+ Adicionar:** texto, frame com foto, fotos nas colunas, foto de fundo, logo ou título.
- As fotos nas colunas sempre desviam do texto e do logo, para não ficar foto embaixo de letra.

## Fotos (aba Foto)
Vale para todos os geradores.
- **Foto de fundo:** fica atrás do pattern. O **véu** tinge a foto na cor do fundo, para o pattern e o texto lerem bem.
- **Frame com foto:** é um bloco preso na grade, por cima do pattern, e o pattern desvia dele.
  - Você escolhe a proporção (1:1, 4:5, 3:2, 9:16), o tamanho, a posição e a borda (Areia, Floresta, Pistache, Lavanda).
  - **Estilo Pixels:** a borda da foto se desfaz na grade do gerador. Blocos nas cores da marca invadem a foto e se espalham para fora, clareando até a cor do fundo, como no outdoor e no roll-up de referência. **Dissolver** define quantas células a faixa tem (1 a 8).
  - **Sangrar:** a foto encosta nas bordas da peça nos lados ancorados. No eixo centralizado, ela vai de ponta a ponta. Exemplos: topo-centro com sangrar = foto no alto em toda a largura (roll-up); meio-direita = metade direita em toda a altura (outdoor). Lado encostado na borda não dissolve.
  - Na peça ele se comporta como o logo: arrastar move, os cantos mudam o tamanho, o duplo clique troca a foto e Delete apaga.
- **Fotos nas colunas:** várias fotos que aparecem só dentro dos pixels que o gerador já desenhou (sem pixel novo; na animação a foto acompanha os pixels), em trechos das colunas do pattern, cada uma desbotando para a cor do fundo numa das pontas, como num tapume editorial. Ficam presas à grade do gerador e desviam do título, do logo e dos textos. Controles: quantidade, largura (0 = automática, cerca de 10 colunas), altura dos trechos, desbotar, tom e **Reposicionar** (sorteia outro arranjo). As fotos se repetem em ciclo. Para carregar, solte várias na zona ou na peça (2 ou mais de uma vez vão direto para as colunas).
- **Carregar:** clique na zona, solte o arquivo nela, solte direto na peça ou cole com **Ctrl+V**.
  - Soltar ou colar em cima do frame (ou com o frame selecionado) troca a foto do frame. No resto da peça vira foto de fundo.
- **Ajustes de cada foto:**
  - **Foco:** clique ou arraste na miniatura para escolher o ponto que deve aparecer. As setas também movem o foco.
  - **Zoom:** de 1× a 3×.
  - **Tom:** Cor, P&B, Verde (duotone Mata → Pistache) ou Lavanda (Mata → Lavanda).
- As fotos são reduzidas a 3200 px no lado maior. Não vão no link, mas saem embutidas no SVG, no PNG e no vídeo.
  - Ao colar no Figma, o tom (filtro SVG) pode se perder. Nesse caso, use o PNG.
- Teste: `node teste-foto.mjs <pasta>`, com o servidor ligado (11 verificações).

**Fonte:** Funnel Sans é a única do projeto, carregada como fonte variável (300 a 800). O peso do título fica em Texto › Estilo › **peso**.

**Layout** (vale nos dois modos): título com `/` para quebrar linha, em blocos em degrau (como na referência) ou texto solto. Tem linha de apoio e logo bicolor (vertical, horizontal ou ícone), com as cores ajustadas ao fundo. Os blocos de texto se encaixam na grade do gerador. O título reduz sozinho quando não cabe na largura.

## Formatos
Digitais em px: post, feed, story, tela, banner web, LinkedIn, e-mail.
Impressos em mm, com sangria: A4, A3, cartaz 50×70, credencial, totem 1×2 m, backdrop 3×2 m, testeira 5×1 m. Também aceita tamanho personalizado.
A linha lilás tracejada na tela marca o corte. Ela não sai no arquivo exportado.

## Abrir e salvos
`abrir-maquina.bat` sobe o `servidor.py`, que serve a máquina e grava os salvos em `salvos/*.json`. Como a pasta está no Drive, o time inteiro vê os mesmos salvos. Remover um salvo pela máquina só move o arquivo para `salvos/.lixeira/`. Se a máquina for aberta sem o servidor, os salvos ficam apenas no navegador.
- **+ Layout** guarda a peça inteira: formato, textos, posições e logo.
- **+ Estilo** guarda só o visual: gerador, cores, bloco e logo. Ao aplicar um estilo, o texto e o formato atuais continuam como estão.

## Animação
**Animar** (tecla `A`) funciona nos três modos:
- **Hastes** (Brotos e Híbrido): a onda de alturas desliza. A velocidade fica em "velocidade da onda".
- **Células que giram** (Mosaico e Híbrido): cada bloco é um cubinho em falso 3D. A face da frente encolhe e escurece enquanto a vizinha entra, e ao fim do giro o bloco mostra a próxima cor da paleta. O padrão **Cubo** (padrão da máquina) gira faixas inteiras, como num cubo mágico. Linhas giram na horizontal e colunas na vertical, e a intensidade define quantas faixas giram por vez. A chave **Letras** (Off/On) liga ou desliga as pilhas de letras no Híbrido e no Mosaico. Os padrões Onda (diagonal), Centro e Aleatório giram célula por célula, em qualquer das quatro direções. Também dá para controlar quantos giros acontecem por segundo.

Ao pausar, o quadro atual vira o estado da peça e é ele que sai no SVG ou PNG. No menu Exportar, **Vídeo animado** grava 8 s em WebM.

Tudo é recortado no quadro: no SVG exportado nada passa da prancheta.

## Na peça
- **Arrastar:** move o título, a linha de apoio, o logo e os textos livres. As setas empurram o item selecionado (Shift = passo maior).
- **Duplo clique no vazio:** cria um texto livre ali. Duplo clique num texto edita. Enter confirma, Shift+Enter quebra a linha, Esc cancela.
- **Clique num item:** abre uma barra com as ações dele. No logo, a barra traz as variações (Principal horizontal, Compacta, Ícone) e as cores. Os cantos da seleção mudam a escala a partir do canto oposto.
- **Com um item selecionado:** `+`/`-` mudam o tamanho, Delete apaga e Enter edita.

## Docks
Os botões no canto de cada dock recolhem os painéis, e a peça ocupa o espaço que sobra. Atalhos: `[` recolhe a esquerda, `]` recolhe a direita e `\` recolhe os dois. O estado fica guardado no navegador.

## Kit 2027 (`kit.html`)

`kit.html` é a prancha com as peças principais da feira:
- **Social:** save the date (feed e story), avatar, 6 destaques.
- **Capas:** LinkedIn, Facebook, YouTube, Meet e header de e-mail.
- **Mídia externa:** outdoor 9×3 e painel digital.
- **Evento:** banner roll-up e telão.
- **Crachás:** 8 categorias, mais o cordão.

Cada peça sai em dois temas, Híbrido e Copa, ou nos dois lado a lado. Cada uma exporta SVG, PNG ou "copiar para o Figma", e **Baixar kit** gera um .zip com todos os SVGs.

Cada peça tem dois botões próprios:
- **Dado:** sorteia outra versão só daquela peça. Com o botão direito, ela volta ao original.
- **Editar:** abre um painel com o preview grande, o tema, os controles do fundo, as cores, Sortear, Original e PNG.

Os ajustes ficam guardados por peça e por tema, neste navegador. O logo e os textos mudam de cor sozinhos quando o fundo é claro.

A arquitetura de informação vem das peças de 2026: logo, edição, data, local, prova, patrocínio e chamada. Os modelos ficam em `pecas.js`. Os dados da feira (`FEIRA`) estão no topo do arquivo, e trocar ali muda o kit inteiro.

Patrocinadores e números de 2027 que ainda não existem aparecem como `[logo]`. O plano está em `PLANO-KIT-2027.md`.

## No celular

Até 900 px de largura, a peça fica fixa em cima e os ajustes ficam numa folha embaixo:
- Na folha, toque na alça para alternar entre meia e cheia, ou arraste para escolher a altura. Na folha cheia a peça continua visível.
- As abas são Fundo, Texto, Logo e Formatos. Os salvos ficam em Formatos.
- Na peça:
  - Toque seleciona.
  - Arrastar move.
  - Pinça com dois dedos muda o tamanho do item selecionado.
  - Duplo toque escreve um texto novo.
- No slider, arrastar ajusta e o duplo toque digita o valor.
- Em Exportar, **Compartilhar imagem** abre a folha do sistema (Fotos, WhatsApp, Drive). O vídeo sai em MP4 no iPhone.
- Com o celular deitado, os ajustes viram um painel lateral.
- Detalhes em `AUDIT-MOBILE.md`.

## No ar
https://construir-ai-2027-maquina.vercel.app (projeto `construir-ai-2027-maquina`, time visants-projects). Na versão online os salvos ficam só no navegador de cada pessoa, porque o `servidor.py` roda apenas localmente.

## Ações rápidas
Na barra de baixo, **Figma** copia o SVG para colar direto no Figma e **PNG** copia a imagem (até 4000 px) para colar em qualquer lugar.

## Atalhos
- `Espaço`: nova semente (mantém os parâmetros)
- `R`: aleatório (sorteia gerador e layout em faixas seguras para a marca; mantém texto, formato e foto). O dado em cada grupo sorteia só aquele grupo.
- `Ctrl+Z` / `Ctrl+Shift+Z`: desfazer / refazer
- Variações (grade com 12 sementes) está escondida. Para religar o botão e o atalho `V`, troque `VARIACOES_ON` para `true` no `index.html`.

A URL guarda todos os parâmetros, incluindo posições e textos livres. **Link desta versão** reabre exatamente o mesmo layout. A foto não vai junto no link.

## Exportar
- **SVG (vetor)**: sai na medida real (mm ou px). O texto fica como texto em Funnel Sans, então a fonte precisa estar instalada para abrir no Illustrator. Antes de mandar para a gráfica, converta o texto em contornos.
- **PNG**: digital em 1×, 2× ou 3×. Impresso em 72, 150 ou 300 dpi, com a fonte embutida. Peças muito grandes, como o backdrop a 300 dpi, são reduzidas ao limite do navegador (~16 mil px). Para essas, use o SVG.
- **Copiar SVG → Figma**: cola direto no Figma, já em camadas (`fundo-gerado` e `layout`).

## Teste de fidelidade
`teste-fidelidade.html` redesenha o banner do Figma (nó 111:6911) com o motor, usando as alturas, posições e ordem medidas, e compara pixel a pixel com `assets/ref-banner-figma.svg`. Ele precisa mostrar **"Gramática fiel ao Figma"**, com erro abaixo de 2/255 (hoje 0,72). Rode depois de qualquer mudança no gerador Brotos.

O que o banner ensinou e o gerador reproduz:
- as hastes lima ficam por baixo e as de folha por cima;
- as pontas caem em poucos níveis, e as repetições formam os blocos de 3 faixas;
- as hastes lima ficam na faixa do meio e as de folha vão aos extremos.

## Trocar logos
Exporte o componente-mestre do Figma em SVG para `assets/` (`logo-vertical.svg`, `logo-horizontal.svg`, `icone.svg`) e rode:

```
python build-logos.py
```

O script tira a moldura do componente e mapeia as cores. A palavra (#F2EAD7) vira a cor A e o contorno/símbolo (#D4490C) vira a cor B. A máquina recolore as duas com a paleta 2027.

## Paleta
Verde Mata #1E3320 · Verde Floresta #2C4A2C · Verde Oliva #879760 · Verde Pistache #C9CE9C · Sálvia Claro #D4DCCC · Lavanda #CDB4E8 · Areia de Restinga #F1EEE6.
Os tons intermediários das barras (musgo, folha, oliva-sol, lima) foram amostrados do banner-conceito.
