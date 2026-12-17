# Segurança

Reporte vulnerabilidades de forma privada pelo canal de segurança do GitHub, se disponível; não publique segredos em issues.

Modelo de ameaças: prompt injection no chat e nas transcrições, XSS, exposição de tokens, mensagens duplicadas, spam, troca de destino e uso de dados sem autorização.

Controles: permissões mínimas, textContent, nenhum script remoto, nenhuma chave embutida, validação de entrada/saída, sessão vinculada ao vídeo e chat, revisão humana antes de cada envio, limitação de frequência e interrupção imediata. Não tente contornar restrições ou retentar automaticamente envio de resultado incerto.

MVP 1 não possui rede própria, captura de áudio, autenticação nem publicação. Auditoria e testes de integração ainda pendentes.
