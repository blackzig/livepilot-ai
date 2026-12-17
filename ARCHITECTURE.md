# Arquitetura

## MVP 1

Manifest V3, painel lateral HTML/CSS/ES modules, service worker para abrir o painel, chrome.storage.local para apelido e chrome.tabs para identificar a URL ativa após gesto do usuário. A extensão não solicita acesso amplo a páginas nem credenciais. Sem servidor, dependências ou chamadas externas.

## MVP 2

Adaptador youtube.mjs com GET exclusivamente para youtube.googleapis.com. Chave própria para chat público (cabeçalho X-Goog-Api-Key), sem OAuth nesta fase. videos.list resolve chat ativo; liveChatMessages.list usa token de próxima página e respeita o intervalo da API (mínimo local de 15 s). Sem chamadas paralelas, sem retry automático; limite de 120 consultas, timeout de 20 s, cancelamento e memória isolada por sessão. Até 200 mensagens e 5000 IDs recentes; eventos de remoção e banimento retiram mensagens correspondentes da janela. Perguntas são heurística. A evolução para streamList e OAuth fica pendente.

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

## Correção 0.2.1

A identificação usa tabs.query({active:true,lastFocusedWindow:true}) e permissões de host limitadas a endereços do YouTube, em vez de activeTab. Alternativa manual valida e normaliza a URL sem rede. Não solicita tabs global, não injeta scripts nem lê conteúdo da página.

## MVP 3

transcript.mjs contém estado limitado, formatação TXT/SRT e normalização de resultados. speech.mjs usa SpeechRecognition/webkitSpeechRecognition no painel, idioma escolhido explicitamente e entrada de áudio padrão autorizada. Reconhecimento pode ser remoto; sem chave extra. Pausa/parada abortam e descartam resultado provisório; reconexão limitada após término normal com fala. Horários aproximados de sessão, não timestamps do vídeo. Inserção manual é alternativa. Nenhuma captura direta de conteúdo audiovisual YouTube. Chat e transcrição permanecem em seções independentes; integração contextual fica para MVP 4.
