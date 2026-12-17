# Arquitetura

## MVP 1

Manifest V3, painel lateral HTML/CSS/ES modules, service worker para abrir o painel, chrome.storage.local para apelido e chrome.tabs para identificar a URL ativa após gesto do usuário. A extensão não solicita acesso amplo a páginas nem credenciais. Sem servidor, dependências ou chamadas externas.

## MVP 2

Adaptador youtube.mjs com GET exclusivamente para youtube.googleapis.com. Chave própria para chat público (cabeçalho X-Goog-Api-Key), sem OAuth nesta fase. videos.list resolve chat ativo; liveChatMessages.list usa token de próxima página e respeita o intervalo da API (mínimo local de 15 s). Sem chamadas paralelas, sem retry automático; limite de 120 consultas, timeout de 20 s, cancelamento e memória isolada por sessão. Até 200 mensagens e 5000 IDs recentes; eventos de remoção e banimento retiram mensagens correspondentes da janela. Perguntas são heurística. A evolução para streamList e OAuth fica pendente.

## Evolução planejada

- YouTube adapter: videos.list (liveStreamingDetails.activeLiveChatId), liveChatMessages.list ou streamList, insert somente com confirmação individual. OAuth com escopos mínimos, limites e tratamento de erros. Diferenciar vídeo comum de live ativa pela API, não pela URL.
- Transcription adapter: fonte de áudio/texto autorizada, sem contornar termos ou direitos; parar a captura imediatamente quando solicitado.
- Context engine: janela limitada de mensagens e transcrição; deduplicação por ID e isolamento por live.
- AI adapter: Sign in with ChatGPT opt-in, prompts separados de dados externos, saída estruturada e validada.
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

transcript.mjs contém estado limitado, formatação TXT/SRT e normalização. tab-audio.mjs valida aba e constrói restrições de áudio tab; speech.mjs solicita stream ID via chrome.tabCapture, consome áudio via getUserMedia com origem tab e usa SpeechRecognition.start(audioTrack) (Chrome desktop 135+). AudioContext reconecta saída aos alto-falantes. Sem microfone ou captura de vídeo. Parada, pausa, navegação e fechamento liberam stream. Reconhecimento pode ser remoto. Chat e transcrição independentes até MVP 4. Uso somente quando direitos e condições da plataforma permitirem.

## 0.3.2

Ação de toolbar registrada explicitamente; diagnóstico por etapa com mensagens sanitizadas, checagem de capturas pendentes da própria extensão, timeout de abertura da trilha e inicialização do AudioContext no gesto do usuário. Nenhuma nova permissão ou fallback de microfone. Causa específica do erro observado em 0.3.1 não confirmada.

## MVP 4

Conector Node.js 22+ em loopback, registro dinâmico e callback OAuth oficial, validação RS256/JWKS e uso do plano via Responses API pública. Host ID e registro persistidos no perfil local, tokens em memória, renovação serializada, modelos descobertos por conta, stream exige response.completed. Painel usa snapshots vinculados ao vídeo, contexto limitado, revisão e consentimento por análise. Conector não é exposto na rede. Sem OpenRouter, envio automático ou publicação. Perfil separado por argumento CLI; login real pendente.

## 0.4.1

Native Messaging com.livepilot.ai inicia o mesmo server.mjs em modo --native. Canal stdout usa mensagens JSON com prefixo uint32 little endian; stdin não aceita comandos. Pareamento é entregue após bind loopback. Conector é vinculado ao ciclo de vida do painel, modo manual ainda disponível. Instalação única por PowerShell no HKCU com origem específica. Sem serviço de inicialização do Windows. Teste Windows pendente.

## 0.4.2

Configuração normalizada e instruções de análise compartilhadas com o conector. Contexto JSON limitado e válido, fontes vinculadas ao vídeo, menções priorizadas, sessão contínua com autorização explícita e apenas fontes ativas. Intervalo 30–600 s, até 12 consultas ou 1 h, sem sobreposição, sem reenvio de contexto idêntico na sessão, parada em erro. JSON de sugestões validado; renderização por DOM seguro e histórico de 60 itens em memória com deduplicação textual. Preferências sem segredos em chrome.storage.local. Polling limitado para concluir login e fechar exclusivamente callback local identificado. Sem publicação.

0.4.3: sugestões espontâneas após intervalo (padrão 30 min), sorteio de uma categoria habilitada, no máximo um texto baseado na transcrição ativa; menções novas separadas, verificação local de 5 s, sem repetir histórico inicial, mínimo 30 s entre chamadas e limite 12/1 h. Sem publicação automática. Validação real pendente.

0.5.0: módulo youtube-publish.mjs usa channels.list, videos.list e liveChatMessages.insert com token da identidade Chrome. publish.mjs controla sessão do painel e confirmação de publicação. Web Locks serializa tentativas e storage.session impede repetição durante a sessão. Configuração OAuth local via PowerShell, sem backend adicional. Nenhuma chamada pelo modelo ou agendador.
