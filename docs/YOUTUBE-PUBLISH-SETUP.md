# Publicação no chat — MVP 5 (0.5.0)

O botão Publicar no chat usa liveChatMessages.insert com OAuth, nunca a chave de leitura. Não há publicação automática. Requer configuração local por instalação e teste real autorizado.

1. Em chrome://extensions, copie o ID do LivePilot AI (32 letras).
2. No projeto existente do Google Cloud com YouTube Data API v3 ativa, configure Google Auth Platform (marca, público, acesso a dados). Para uso pessoal em modo Testing, inclua sua conta entre usuários de teste. Adicione o escopo https://www.googleapis.com/auth/youtube.force-ssl, que permite operações mais amplas que publicação; o LivePilot usa apenas canais/vídeos e envio individual.
3. Em Clients/Credenciais, crie OAuth client ID do tipo Chrome Extension e informe o ID exato da extensão. Copie o Client ID público (termina em .apps.googleusercontent.com). Não crie nem compartilhe Client Secret.
4. Na raiz do repo, execute .\connector\configure-youtube.ps1 e informe o Client ID. O manifesto local recebe oauth2. Recarregue o LivePilot AI. Não versione essa alteração.
5. Abra uma live permitida, conecte YouTube no painel e confira o canal exibido. Gere uma sugestão manual ou contínua, revise o texto e clique Publicar no chat. Confirme canal, título, ID e texto na caixa de confirmação. Teste inicialmente em uma live própria/autorizada. Confira o resultado diretamente no chat.
6. Se cancelar, nada será enviado. Se o resultado for incerto, confira o chat; não tente reenviar automaticamente. A extensão registra tentativas nesta sessão do navegador para impedir repetição e limita a frequência a uma publicação por 30 segundos. As restrições do chat e a cota do Google continuam válidas.
7. Para desconectar, use o botão; para revogar autorização no Google, use https://myaccount.google.com/connections.

## Atualizar o código depois de configurar OAuth

Guarde seu Client ID localmente. O manifesto é rastreado pelo Git e a configuração local não deve ser commitada. Antes de atualizar, execute .\connector\configure-youtube.ps1 -Remove e confira git diff -- extension/manifest.json. Se restar apenas diferença de formatação gerada pelo script e não houver outras edições suas nesse arquivo, execute git restore -- extension/manifest.json. Depois git pull origin main e execute novamente .\connector\configure-youtube.ps1. Não use git restore se houver alterações próprias a preservar. A instalação Native Messaging não precisa ser repetida se o caminho e ID não mudaram.

Referências:
- https://developer.chrome.com/docs/extensions/how-to/integrate/oauth
- https://developers.google.com/youtube/data/reference/rest/v3/liveChatMessages/insert
- https://developer.chrome.com/docs/extensions/reference/api/identity

Validação real de OAuth, canal e publicação pendente. A configuração não substitui permissões e políticas do YouTube. O monitoramento de chat continua independente, por chave de API.
