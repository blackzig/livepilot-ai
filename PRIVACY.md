# Privacidade — MVP 2

A extensão guarda somente o nome ou @usuário escolhido em chrome.storage.local. A simulação é local. Ao iniciar o monitoramento, o ID do vídeo, identificador do chat, token de paginação e chave de API são enviados exclusivamente à API oficial do Google. Mensagens, nomes de participantes, IDs e horários são processados em memória; até 200 mensagens e 5000 IDs recentes, sem histórico persistente. A chave não é salva; a sessão termina ao fechar o painel ou parar. Limpar e parar apaga a janela local; fechar o painel também libera a memória. Não há telemetria própria nem envio a IA. O usuário pode apagar seu nome salvo pelo painel.

Fases futuras deverão informar finalidade, dados processados, prestadores externos, retenção, exclusão, transferências e base legal aplicável, além de observar LGPD e políticas do YouTube. Integrações de IA serão opcionais e explicitadas antes de transmitir dados; conteúdo de terceiros não será coletado indiscriminadamente.

Este documento descreve o MVP, não constitui parecer jurídico nem política definitiva para distribuição pública.

Versão 0.2.1: acesso aos hosts do YouTube para identificar o endereço da aba ativa quando o painel abre ou o usuário solicita; nenhum conteúdo de página é lido. A URL manual também pode ser validada localmente.
