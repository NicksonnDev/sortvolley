# NickVolley 🏐

Seus jogadores. Seus times. Seu jogo.

PWA independente para organizar partidas de vôlei: cadastro local, seleção de presentes, sorteio aleatório, reservas e compartilhamento. Sem backend ou dependências.

**Autor:** [Nickson (NicksonnDev)](https://github.com/NicksonnDev) · v1.0.0

## Executar localmente

```bash
python -m http.server 8080
```

Abra http://localhost:8080/. Para instalação e offline em celular, publique em HTTPS.

## Publicar

Crie o repositório público `nickvolley` na sua conta GitHub, vazio. Na pasta deste projeto:

```bash
git init
git add .
git commit -m "feat: release NickVolley v1.0.0"
git branch -M main
git remote add origin https://github.com/NicksonnDev/nickvolley.git
git push -u origin main
```

Em Settings > Pages, escolha Deploy from a branch, main, /(root), Save. O endereço previsto é https://nicksonndev.github.io/nickvolley/ (somente após publicação).

## Instalação

- iOS: Safari > Compartilhar > Adicionar à Tela de Início > Abrir como App da Web (quando disponível).
- Android: Chrome > menu ⋮ > Instalar aplicativo ou Adicionar à tela inicial.
- Abra conectado, aguarde “Disponível offline” e teste em modo avião.

Cada aparelho possui seus próprios dados. Limpar dados do site pode apagá-los. Não há sincronização ou APK/IPA. A chave de armazenamento anterior foi mantida para preservar os dados se a aplicação for atualizada na mesma origem e no mesmo contexto de armazenamento.

## Atualizações

Incremente CACHE em sw.js quando publicar uma nova versão. Publique todos os arquivos juntos.
