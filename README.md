# LivePilot AI

Extensão open source para acompanhar lives do YouTube, compreender seu contexto e apoiar a participação no chat com IA.

**Estado: MVP 1 — 0.1.0 (experimental).** A extensão identifica URLs de vídeos do YouTube e permite simular mensagens para testar a detecção de menções. Ainda não consulta chats reais, captura áudio, usa IA ou publica mensagens.

## Instalação local (Chrome)

1. Clone ou baixe este repositório.
2. Abra `chrome://extensions` e habilite o modo desenvolvedor.
3. Clique em **Carregar sem compactação** e escolha a pasta `extension`.
4. Abra uma live no YouTube e clique no ícone LivePilot AI.
5. No painel lateral, clique em **Identificar vídeo**. Configure seu @usuário ou nome e teste uma mensagem manualmente.

Chrome 116+ é o alvo inicial. Edge será validado separadamente.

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
