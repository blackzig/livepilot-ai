# LivePilot AI

Extensão open source para acompanhar lives do YouTube, compreender seu contexto e apoiar a participação no chat com IA.

**Estado: MVP 3 — 0.3.0 (experimental).** Chat público validado na primeira consulta real em Chrome (0.2.1). Transcrição de entrada autorizada e inserção manual implementadas; validação de áudio real pendente. OAuth, IA e publicação ainda não implementados.

## Instalação local (Chrome)

1. Clone ou baixe este repositório.
2. Abra `chrome://extensions` e habilite o modo desenvolvedor.
3. Clique em **Carregar sem compactação** e escolha a pasta `extension`.
4. Abra uma live no YouTube e clique no ícone LivePilot AI.
5. No painel lateral, clique em **Identificar vídeo** ou cole a URL no campo Vídeo e clique em **Validar URL colada**. Configure seu @usuário ou nome e teste uma mensagem manualmente.

Chrome 116+ é o alvo inicial (Chrome 116 para MVP 1; MVP 2 requer Chrome 116+ com AbortSignal.any e timeout; use versão atualizada). Edge será validado separadamente.

## Monitorar chat público (MVP 2)

Consulte [configuração da API e teste manual](docs/YOUTUBE-SETUP.md). Informe a URL, seu @usuário e a chave da YouTube Data API v3 no painel. A chave fica apenas em memória durante a sessão e não é salva. Inicie e mantenha o painel aberto; parar cancela consultas. O filtro "Apenas menções" destaca mensagens dirigidas a você. Perguntas são sinalizadas por uma heurística simples de ponto de interrogação.

O histórico inicial recente também é exibido. O painel conserva até 200 mensagens na memória e encerra após 120 consultas por sessão, no fechamento ou ao detectar falhas/fim da live. Chats restritos não são suportados.

## Transcrição (MVP 3)

Consulte [configuração e teste de transcrição](docs/TRANSCRIPTION-SETUP.md). Use entrada de áudio padrão do Chrome (microfone ou fonte original autorizada), selecione idioma, confirme autorização e inicie. O reconhecimento de voz depende do navegador e pode processar áudio remotamente; não requer chave adicional. Não captura áudio de abas do YouTube. Entrada manual alternativa, trechos finais e provisórios, pausa, parada, exportação TXT/SRT e limpeza. Horários aproximados relativos à sessão. Janela de 500 trechos; não há armazenamento de áudio nem de transcrição em disco salvo exportação voluntária.

## Visão do produto

- Leitura de chat via YouTube Data API e identificação de menções.
- Transcrição de áudio ou texto de fonte autorizada.
- Perguntas, observações e respostas contextualizadas com IA.
- Revisão, edição e aprovação antes de publicar pela API oficial.
- Memória temporária, resumo e verificação de fatos com fontes.
- Integração planejada com OpenRouter e modelos de transcrição configuráveis.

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
