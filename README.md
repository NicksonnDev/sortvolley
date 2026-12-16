# SortVoley 🏐

Seus jogadores. Seus times. Seu jogo.

PWA independente para organizar partidas de vôlei: cadastro local, seleção de presentes, sorteio aleatório, reservas e compartilhamento. Sem backend ou dependências.

## Executar localmente

```bash
python -m http.server 8080
```

Abra http://localhost:8080/. Para instalação e offline em celular, publique em HTTPS.

## Instalação

- iOS: Safari > Compartilhar > Adicionar à Tela de Início > Abrir como App da Web (quando disponível).
- Android: Chrome > menu ⋮ > Instalar aplicativo ou Adicionar à tela inicial.
- Abra conectado, aguarde “Disponível offline” e teste em modo avião.

Cada aparelho possui seus próprios dados. Limpar dados do site pode apagá-los. Não há sincronização ou APK/IPA. A chave de armazenamento anterior foi mantida para preservar os dados se a aplicação for atualizada na mesma origem e no mesmo contexto de armazenamento.

## Atualizações

Incremente CACHE em sw.js quando publicar uma nova versão. Publique todos os arquivos juntos.

## Versão 1.1.0

Interface renovada, temas claro e escuro, controles de quantidade e indicador de vagas. Seção Sobre removida. Créditos mantidos no rodapé.

## Versão 1.2.0

- Modalidades quadra (6 posições, numeração 4–3–2 / 5–6–1) e areia (dois lados). A quantidade de jogadores continua editável; posições excedentes não são inventadas e jogadores sem posição aparecem abaixo do mapa.
- Times numerados pela ordem do sorteio. Time 1 e Time 2 disputam automaticamente o primeiro saque; o outro escolhe o lado. O botão Sortear bola/lado refaz apenas essa decisão.
- Escalação manual por time, sem jogadores duplicados, com troca automática ao selecionar alguém já posicionado.
- Resultado, posições e modalidade persistem localmente; alterações no elenco ou na configuração invalidam o sorteio anterior. Compartilhamento inclui os papéis de abertura e as posições escolhidas.
- Mantidos o tema escuro, os ícones e a chave local de jogadores. Cache atualizado para 1.2.0.

Para atualizar um repositório existente, extraia os arquivos na raiz (preserve `.git`), execute `git add .`, `git commit -m "feat: add court lineups and opening toss"` e `git push origin main`.

## Versão 1.3.0

Quatro telas independentes com menu inferior fixo: Jogadores, Formação, Times e Escalação. Navegação por hash, sem recarregar nem perder os dados. A modalidade fica na Formação; o sorteio abre a aba Times. Apenas o Time 1 ou Time 2 recebe o ícone de bola, escolhido aleatoriamente (50/50) uma única vez por sorteio completo. Não há botão de novo sorteio da bola. Na Escalação, o outro time escolhe esquerda/direita e o adversário recebe o lado oposto. Posições individuais seguem a orientação de cada jogador de frente para a rede; não há espelhamento do diagrama. Os demais times mantêm a ordem e não recebem papéis de abertura. Compartilhamento permanece na Escalação. Reservas continuam identificadas no resultado, quando houver. A chave local foi mantida e os resultados da v1.2.0 podem ser restaurados sem re-sortear a bola. Cache 1.3.0.

## Versão 1.4.0

- A aba Jogadores ocupa a altura disponível; somente a lista de jogadores rola. Os controles e a navegação continuam acessíveis. Instruções de instalação ficam recolhidas.
- Os dois primeiros times recebem ícones complementares de bola (primeiro saque) e quadra (direito de escolher o lado), definidos no sorteio original. A escolha física de lado não é registrada no aplicativo. A aba Escalação contém apenas o mapa de posições e ações de escalação/compartilhamento.
- Compartilhar abre uma prévia com todos os times, modalidade, posições preenchidas ou não definidas, jogadores sem posição, reservas e papéis iniciais. O texto pode ser copiado ou enviado pelo menu nativo quando disponível.
- Exportação PDF ainda não implementada; proposta para etapa futura: relatório visual com uma quadra por time e resumo de abertura.
- Mantida a chave de armazenamento e o tema. Cache 1.4.0.

Atualização: extraia na raiz do repositório existente preservando `.git`, depois `git add .`, `git commit -m "feat: improve player scrolling and sharing"` e `git push origin main`.


## Versão 1.5.0

- Quinta aba Campeonato: sorteio de chave de eliminação direta a partir dos times existentes (mínimo 2, máximo 100). O sorteio usa Fisher–Yates com a fonte aleatória do aplicativo. Não modifica os times nem os papéis de bola/quadra.
- Para números que não são potências de dois, vagas livres são distribuídas aleatoriamente em partidas distintas da primeira fase; os respectivos times avançam automaticamente. Com 10 times, 4 disputam 2 jogos preliminares e 6 avançam diretamente às quartas.
- Selecione o vencedor de cada jogo para classificá-lo. As fases podem ser consultadas pelo seletor ou setas. O campeão é exibido com os jogadores após a final.
- Corrigir um vencedor apaga apenas os resultados que dependem daquela partida. Reiniciar a chave requer confirmação; não altera as escalações. O campeonato é salvo dentro do resultado existente, e é invalidado quando o elenco/configuração muda ou um novo sorteio completo é realizado, assim como o resultado anterior.
- Removidos os títulos redundantes da Formação e da Escalação. Mantidos tema, rolagem interna de jogadores, posições, ícones, compartilhamento textual e chave de armazenamento. PDF não implementado.
- Atualizado o cache PWA para 1.5.0, incluindo js/championship.js.

## Versão 1.6.0

- Tela de apresentação na abertura padrão do aplicativo, com nome, slogan, descrição, botão Começar, instalação, créditos, versão e status real do cache offline. O logotipo no cabeçalho retorna ao início; as cinco abas operacionais continuam no menu inferior. Nenhum rodapé de créditos nas abas.
- Chaveamento visual com colunas de fases e conexões desenhadas por SVG local; seleção de vencedor diretamente no confronto, classificação imediata, ligações destacadas e campeão ao final. A área da chave possui rolagem interna horizontal e vertical; atalhos de fases facilitam campeonatos grandes. A lógica e os dados da versão 1.5.0 foram preservados.
- Mantidos os modos claro/escuro e as funcionalidades anteriores. Cache atualizado para 1.6.0. Exportação em PDF permanece não implementada.


## Versão 1.7.0 — Formatos de campeonato

- Mata-mata (padrão): 2 a 100 equipes, incluindo números ímpares. Apenas partidas reais recebem numeração; avanços automáticos aparecem como **Classificação direta** e não exigem seleção de vencedor. Os identificadores permanecem os dos times sorteados. O campeonato completo tem N − 1 partidas.
- Grupos + mata-mata: 3 a 100 equipes. Os grupos são sorteados e balanceados (diferença máxima de uma equipe), com quantidade de grupos em potência de dois e pelo menos três times por grupo. Todos jogam entre si dentro de cada grupo; os dois primeiros em vitórias avançam. Empates que afetam a classificação exigem uma decisão manual, conforme o critério combinado pelos participantes; o aplicativo não registra placares.
- O mata-mata é liberado após todas as classificações. Com dois ou mais grupos, o primeiro de um grupo enfrenta o segundo do grupo pareado; equipes de um mesmo grupo ficam em metades opostas da chave. Com um único grupo, os dois classificados disputam a final.
- Com seis equipes: mata-mata tem duas classificações diretas e cinco partidas; grupos têm dois grupos de três, seis partidas de grupos e três eliminatórias (nove ao todo).
- É possível corrigir resultados. Uma alteração que invalide ou modifique a classificação reinicia a etapa eliminatória. Novo campeonato requer confirmação e permite selecionar novamente o formato, sem alterar times e escalações.
- Armazenamento anterior preservado; chaves de mata-mata existentes são compatíveis. Cache atualizado para 1.7.0. Exportação PDF ainda não implementada.

Testes de lógica: `node tests/championship.test.js`. Validação de interface realizada no Chromium com armazenamento simulado; teste real do Service Worker e instalação mobile ainda pendente.
