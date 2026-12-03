# Kit 2027 · layouts com Híbrido e Ramos

## Fontes lidas

- **Figma de produção 2026** (`QmCGKRD39Fv7x3qRJnLoTi`): ~70 páginas de demanda com hora orçada. As principais são:
  - Outdoors e painéis digitais (20h).
  - Crachás (25h e 4h).
  - Social Media Kit (4h).
  - Banner (2h).
  - Telão (6h).
  - Lonas de credenciamento, pórtico e palestras.
  - Save the date.
  - Fundo Meet.
  - Assinatura de e-mail.
  - Capas de redes.
  - Kit 2027 (6ª edição, já começado no laranja 2026).
- **Catálogo de jobs (visant-board) e Linear** (projeto Feira Construir Aí 2026). A demanda mais recorrente é:
  - Lonas.
  - Outdoors 4x e 6x, mais painéis digitais 12x.
  - Crachás de 8 tipos, mais pulseiras e cordão.
  - Feed e stories.
  - Capas de redes.
  - Rodateto e rodapé de e-mail.
  - Banners de site.
  - Telão 3×8.
- **VSN-854** (Conceito 2027): 6ª edição, **14 a 17/09/2027**, Expocentro, Balneário Camboriú/SC. Tema Biofilia. Em 2026 foram 33.181 visitantes. O slogan ainda está em aberto.

## Arquitetura de informação herdada de 2026

Ela se repete em todas as peças:
1. Logo grande.
2. "Xª edição".
3. Data com ícone.
4. Local com ícone.
5. Prova: m², expositores, visitantes.
6. Faixa de patrocínio (ouro, prata e bronze).
7. Chamada: credenciamento em construir.ai, @feiraconstruirai.

Em 2027 a pílula arredondada vira **bloco reto na grade das células**, que é o idioma do conceito: título em blocos e pixels. O fundo vem da máquina, desviando de todo o texto.

## Peças (cada uma em Híbrido e em Ramos)

| Grupo | Peça | Formato |
|---|---|---|
| Social | Save the date feed | 1080×1350 |
| Social | Save the date story | 1080×1920 |
| Social | Avatar | 1080×1080 |
| Social | Destaques (6 ícones) | 1080×1080 |
| Social | Capa LinkedIn | 1584×396 |
| Social | Capa Facebook | 1640×624 |
| Social | Capa YouTube | 2560×1440 (área segura 1546×423) |
| Social | Fundo Meet | 1920×1080 |
| Social | Header e-mail | 600×240 |
| Externo | Outdoor 9×3 m | 9000×3000 mm |
| Externo | Painel digital vertical | 576×1920 |
| Evento | Banner roll-up 85×200 cm | mm |
| Evento | Telão 8×3 m | 1920×720 |
| Evento | Crachá 10×14 cm × 8 categorias | mm |
| Evento | Cordão 2×90 cm | mm |

## Regras

- **Nenhum número inventado.** Patrocinadores, m² e expositores de 2027 ficam como placeholder visível, por exemplo `[logo]` e `+__ expositores`. Usamos só o que está no VSN-854.
- **Nenhum slogan inventado.** Usamos "Conceito 2027 · Biofilia" até haver um aprovado.

## Entrega

- `kit.html`: prancha com todas as peças. Cada uma tem SVG, PNG e "copiar para o Figma", com troca de tema e semente.
- `pecas.js`: os modelos de peça, que a máquina reaproveita.
