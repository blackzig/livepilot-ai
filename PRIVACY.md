# Privacidade — MVP 4

A extensão guarda somente o nome ou @usuário escolhido em chrome.storage.local. A simulação é local. Ao iniciar o monitoramento, o ID do vídeo, identificador do chat, token de paginação e chave de API são enviados exclusivamente à API oficial do Google. Mensagens, nomes de participantes, IDs e horários são processados em memória; até 200 mensagens e 5000 IDs recentes, sem histórico persistente. A chave não é salva; a sessão termina ao fechar o painel ou parar. Limpar e parar apaga a janela local; fechar o painel também libera a memória. Não há telemetria própria; envio à IA apenas por autorização individual no MVP 4. O usuário pode apagar seu nome salvo pelo painel.

Fases futuras deverão informar finalidade, dados processados, prestadores externos, retenção, exclusão, transferências e base legal aplicável, além de observar LGPD e políticas do YouTube. Integrações de IA serão opcionais e explicitadas antes de transmitir dados; conteúdo de terceiros não será coletado indiscriminadamente.

Este documento descreve o MVP, não constitui parecer jurídico nem política definitiva para distribuição pública.

Versão 0.2.1: acesso aos hosts do YouTube para identificar o endereço da aba ativa quando o painel abre ou o usuário solicita; nenhum conteúdo de página é lido. A URL manual também pode ser validada localmente.

MVP 3.1: após confirmação explícita, captura somente a trilha de áudio da aba selecionada pela URL ativa, sem microfone ou vídeo. O Chrome pode enviar áudio ao serviço de reconhecimento; processamento local não é garantido. Nenhuma gravação persistente; texto em memória até 500 trechos, exportação voluntária. Pausar, parar, fechar painel ou trocar vídeo libera a captura. Nenhum envio ao OpenRouter.

MVP 4: o conector local guarda host ID e registro OAuth (client ID e subject verificado) na pasta pessoal .livepilot-ai. Tokens ficam somente na memória do processo; código de pareamento muda por execução e não é persistido na extensão. Contexto textual limitado, revisável e enviado somente após confirmação individual à OpenAI, store=false. Nomes de autores não são incluídos por padrão, mas texto pode conter identificadores; revise antes de enviar. Não há áudio enviado à OpenAI nem publicação. Desconectar tenta revogar refresh token; a revogação pode não ser confirmada. Gerencie acesso no ChatGPT.

0.4.1: registro local do host Windows, manifesto e launcher na pasta .livepilot-ai; apenas ID da extensão e caminhos locais, sem segredos persistidos. Pareamento recebido via canal nativo e mantido em memória. Nenhum envio de contexto ou login automático. Desinstalador remove registro e arquivos do host, preserva registro OAuth existente.

0.4.2: opção explícita de envio contínuo de texto recente à OpenAI, limitada a uma sessão e vídeo, somente fontes ativas selecionadas; desligada por padrão. Preferências de análise e modelo são persistidas, mas consentimento, histórico de sugestões, tokens e textos da live não são persistidos pela extensão. Parar encerra novas consultas e tenta cancelar a em andamento; envio já realizado não pode ser desfeito. Histórico de até 60 sugestões em memória, limpável. Nenhuma publicação automática.

0.4.3: sugestões espontâneas após intervalo (padrão 30 min), sorteio de uma categoria habilitada, no máximo um texto baseado na transcrição ativa; menções novas separadas, verificação local de 5 s, sem repetir histórico inicial, mínimo 30 s entre chamadas e limite 12/1 h. Sem publicação automática. Validação real pendente.

0.5.0: autorização Google para publicar individualmente; dados do canal e token processados no painel/cache de identidade Chrome. Texto aprovado enviado somente à API YouTube. Registro temporário de tentativas (chave com texto normalizado, canal e vídeo, horário) em chrome.storage.session para evitar repetição, limpo ao reiniciar navegador ou extensão. Nenhum envio automático. Client ID público no manifesto local; sem client secret.
