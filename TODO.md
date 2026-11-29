# Pendências

Atualizado em 29/11/2026. Para ver a lista tirada direto das entradas, rode
`pnpm review`.

## Rascunhos (fora do site)

| Acervo | O que falta |
| --- | --- |
| Armazém Memória | Confirmar quem coordena o acervo desde a morte de Marcelo Zelic, em 2023. |
| Arquivo Lésbico Brasileiro | Uma pessoa da curadoria se cadastrar e conferir uma amostra, sem reproduzir o material. |
| MUTHA | Abrir um item de uma coleção e registrar a amostra. |
| Nova Cartografia Social da Amazônia | Confirmar quem decide sobre a curadoria e a manutenção da coleção digital. |
| Terreiro do Gantois | O site só funciona em http. Publicar quando houver https. |
| Cantigas do Jarê | O certificado https do site está vencido. Publicar quando for renovado. |
| El Topo Blindado | O PDF da amostra saiu do ar (lido no Internet Archive) e não traz data. |
| Mobile Indigenous Community Archive | Os itens marcados como "só para a comunidade" abrem sem login. Perguntar ao projeto antes de divulgar. |

## Entradas publicadas

- **Biblioteca de Zines**: outra pessoa precisa revisar a entrada, porque quem mantém o catálogo colabora com a biblioteca.
- **Museu Kuahí**: confirmar quem mantém o museu e se há protocolo comunitário para os objetos rituais publicados.
- **Xingu Entangled**: confirmar com a equipe como a comunidade de Ipatse participou e conferir se os vídeos carregam.

## Entradas sem captura de tela

- Por cuidado com quem aparece nas imagens: ACEA (El Alto), Atitlán, LGBTQIA+ e HIV na Venezuela, Museu Virtual Origens, Museu Afro Digital do Maranhão, Museu das Remoções e Imagoteca do Paraguai.

Para as demais pendências das entradas novas, rode `pnpm review`.

## Site

- Enviar uma resposta de teste pelo formulário e confirmar que ela chega à caixa de respostas.
- Testar a navegação por teclado e com VoiceOver no Safari. Os testes automáticos rodam só no Chromium.
- Confirmar no relatório do GA4 que o evento `archive_open` aparece.

## Estado em 29/11/2026 (para a próxima sessão)

- 87 acervos publicados, 14 em rascunho. Rascunhos sem imagem: Facebook ou login cobrindo a página (Acervo Origens, Chanacomchana, Museu Afrodigital UFBA), banner de anúncio (Velhos Mestres), material ritual (Iyá Davina), sem cópia no Internet Archive (La Información).
- Norte ainda fraco: nenhum site verificável achado para marabaixo, carimbó, cartazes de aparelhagem, Curiaú, Mazagão ou Bailique. Vale pedir indicações a quem é da região.
- Regras: entrada publicada precisa de imagem; nunca contornar bloqueio anti-robô (usar Internet Archive); site com spam de cassino ou que expõe dados pessoais sai sem registro público; agentes em Sonnet com esforço médio.
- Fluxo: `pnpm screenshots <id>` → revisar imagem → `pnpm check:data` → build → testes.
