# Configurar leitura de chat público

1. Abra https://console.cloud.google.com/ e selecione ou crie um projeto.
2. Em APIs e serviços > Biblioteca, habilite YouTube Data API v3.
3. Em Credenciais, crie uma chave de API própria. Restrinja a chave à YouTube Data API v3; configure restrições adicionais de cliente compatíveis com sua instalação e monitore a cota. Não publique ou compartilhe a chave.
4. Atualize a extensão em chrome://extensions e abra uma live pública com chat ativo.
5. Abra o painel pelo ícone, confira a URL, informe seu identificador e cole a chave no campo protegido. Clique em iniciar.
6. Confira título, mensagens, contador, filtro de menções e parada. A chave será limpa da interface ao iniciar; reintroduza para nova sessão.
7. Para testar menções, use o simulador ou uma live autorizada com um participante que possa mencionar seu identificador. Não faça spam.
8. Teste vídeo gravado, chave incorreta, fechamento do painel e limpeza.

A API aceita chave para chat público; chats restritos exigem OAuth. O polling respeita o intervalo informado pela API e o mínimo local de 15 s. A primeira resposta contém histórico recente. Até 120 consultas por sessão; a sessão interrompe em caso de falha ou encerramento. Verifique cota no Google Cloud. O monitoramento não é contínuo em segundo plano; mantenha o painel aberto.

Referências:
- https://developers.google.com/youtube/data/reference/rest/v3/liveChatMessages/list
- https://developers.google.com/youtube/data/reference/rest/v3/videos
- https://developers.google.com/youtube/data/live/streaming-live-chat

Checklist manual: ainda não executado com credenciais reais.

Se a identificação automática não funcionar, cole a URL na seção Vídeo e clique em Validar URL colada. Confira se o Chrome concedeu acesso da extensão ao YouTube. Não altere políticas administrativas para contornar restrições.
