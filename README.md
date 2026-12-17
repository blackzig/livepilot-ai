# LivePilot AI

Extensão open source para acompanhar lives do YouTube, compreender seu contexto e apoiar a participação no chat com IA.

**Estado: MVP 4 — 0.5.0 (experimental).** Chat público e transcrição de aba validados inicialmente pelo usuário; integração oficial Sign in with ChatGPT implementada, login, catálogo e primeira resposta validados pelo usuário. Análise contínua implementada, teste real pendente. Publicação individual via OAuth implementada; teste real pendente.

## Instalação local (Chrome)

1. Clone ou baixe este repositório.
2. Abra `chrome://extensions` e habilite o modo desenvolvedor.
3. Clique em **Carregar sem compactação** e escolha a pasta `extension`.
4. Abra uma live no YouTube e clique no ícone LivePilot AI.
5. No painel lateral, clique em **Identificar vídeo** ou cole a URL no campo Vídeo e clique em **Validar URL colada**. Configure seu @usuário ou nome e teste uma mensagem manualmente.

Chrome desktop 135+ é necessário para reconhecimento a partir de uma trilha de áudio. Edge ainda não validado.

## Monitorar chat público (MVP 2)

Consulte [configuração da API e teste manual](docs/YOUTUBE-SETUP.md). Informe a URL, seu @usuário e a chave da YouTube Data API v3 no painel. A chave fica apenas em memória durante a sessão e não é salva. Inicie e mantenha o painel aberto; parar cancela consultas. O filtro "Apenas menções" destaca mensagens dirigidas a você. Perguntas são sinalizadas por uma heurística simples de ponto de interrogação.

O histórico inicial recente também é exibido. O painel conserva até 200 mensagens na memória e encerra após 120 consultas por sessão, no fechamento ou ao detectar falhas/fim da live. Chats restritos não são suportados.

## Transcrição (MVP 3)

Consulte [configuração e teste de transcrição](docs/TRANSCRIPTION-SETUP.md). A versão 0.3.2 mantém a captura de aba e acrescenta diagnóstico de falhas; substitui a entrada padrão pelo áudio da aba ativa correspondente à live. Requer autorização da fonte e respeito às condições da plataforma; não usa microfone, não grava mídia e não requer chave adicional. Reconhecimento pelo Chrome pode ser remoto. Pausa, retomada, parada, entrada manual e exportações TXT/SRT aproximadas. Janela de 500 trechos. Primeira transcrição real validada na versão 0.3.2; sessões prolongadas e controles ainda pendentes.

## ChatGPT (MVP 4)

Instale Node.js 22+. No Windows, execute uma vez `.\connector\install-native.ps1` na raiz, informe o ID da extensão e recarregue o Chrome. Ao abrir o painel, o Native Messaging inicia o conector e preenche o pareamento automaticamente. Alternativa manual: `node connector/server.mjs` e código do terminal. Clique Continue with ChatGPT, autorize no site oficial e Atualizar conexão. Selecione modelo disponível, prepare e revise o contexto e autorize cada análise. Veja [configuração](docs/CHATGPT-SETUP.md). Nenhuma chave da OpenAI é necessária no fluxo elegível; uso sujeito a limites do plano. Não usa cookies do ChatGPT. Login, catálogo e primeira resposta real validados. A análise contínua é opcional, exige autorização por live e usa apenas fontes ativas do mesmo vídeo. Padrão de 30 minutos e perfil acadêmico, uma sugestão espontânea sorteada por intervalo, menções separadas, até 12 consultas/1 hora, sem publicação. Preferências salvas; sugestões permanecem em memória.

## Publicação no YouTube (MVP 5)

Configure um Client ID OAuth do tipo Chrome Extension no Google Cloud e execute o script local conforme [o guia de publicação](docs/YOUTUBE-PUBLISH-SETUP.md). Conecte o canal e confirme individualmente cada sugestão. Nenhum envio automático. O manifesto local precisa ser restaurado antes de atualizar (veja guia).

## Visão do produto

- Leitura de chat via YouTube Data API e identificação de menções.
- Transcrição de áudio ou texto de fonte autorizada.
- Perguntas, observações e respostas contextualizadas com IA.
- Revisão, edição e aprovação antes de publicar pela API oficial.
- Memória temporária, resumo e verificação de fatos com fontes.
- Integração oficial Sign in with ChatGPT, sem OpenRouter.

Não contornamos restrições de chat, limites de API, direitos autorais ou controles de acesso. Não há publicação automática nesta versão.

## Testes

Com Node.js 22+ execute `node --test tests/*.test.mjs`. A instalação da extensão não depende de Node.js.

## Documentação

- [Roadmap](ROADMAP.md)
- [Arquitetura](ARCHITECTURE.md)
- [Requisitos](docs/REQUIREMENTS.md)
- [Segurança](SECURITY.md)
- [Privacidade](PRIVACY.md)
- [Instruções para agentes](AGENTS.md)

Licença: MIT.
