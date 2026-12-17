# Arquitetura

## MVP 1

Manifest V3, painel lateral HTML/CSS/ES modules, service worker para abrir o painel, chrome.storage.local para apelido e chrome.tabs para identificar a URL ativa após gesto do usuário. A extensão não solicita acesso amplo a páginas nem credenciais. Sem servidor, dependências ou chamadas externas.

## Evolução planejada

- YouTube adapter: videos.list (liveStreamingDetails.activeLiveChatId), liveChatMessages.list ou streamList, insert somente com confirmação individual. OAuth com escopos mínimos, limites e tratamento de erros. Diferenciar vídeo comum de live ativa pela API, não pela URL.
- Transcription adapter: fonte de áudio/texto autorizada, sem contornar termos ou direitos; parar a captura imediatamente quando solicitado.
- Context engine: janela limitada de mensagens e transcrição; deduplicação por ID e isolamento por live.
- AI adapter: OpenRouter opt-in, prompts separados de dados externos, saída estruturada e validada.
- Review queue: usuário revisa conteúdo e destino; nenhuma publicação por instrução do modelo ou do chat.
- Storage: preferências locais, histórico desligado por padrão; credenciais efêmeras quando possível.

Referências oficiais:
- https://developer.chrome.com/docs/extensions/reference/api/sidePanel
- https://developers.google.com/youtube/data/reference/rest/v3/videos
- https://developers.google.com/youtube/data/reference/rest/v3/liveChatMessages/list
- https://developers.google.com/youtube/data/reference/rest/v3/liveChatMessages/streamList
- https://developers.google.com/youtube/data/live/reference/rest/v3/liveChatMessages/insert
- https://developers.google.com/youtube/terms/developer-policies
