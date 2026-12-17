# Segurança

Reporte vulnerabilidades de forma privada pelo canal de segurança do GitHub, se disponível; não publique segredos em issues.

Modelo de ameaças: prompt injection no chat e nas transcrições, XSS, exposição de tokens, mensagens duplicadas, spam, troca de destino e uso de dados sem autorização.

Controles: permissões mínimas, textContent, nenhum script remoto, nenhuma chave embutida, validação de entrada/saída, sessão vinculada ao vídeo e chat, revisão humana antes de cada envio, limitação de frequência e interrupção imediata. Não tente contornar restrições ou retentar automaticamente envio de resultado incerto.

MVP 2 possui acesso de rede limitado ao host oficial da API YouTube. A chave própria é mantida somente em memória, enviada em cabeçalho e nunca registrada nos logs; mensagens de erro não exibem respostas brutas. Somente GET é implementado, com cancelamento, timeout, limite de consultas e sem retentativas automáticas. OAuth, captura e publicação ausentes. Restringir a chave à YouTube Data API v3, monitorar a cota e revogar se exposta. Auditoria e testes de integração ainda pendentes.

Versão 0.2.1: permissões de host adicionais restritas ao YouTube para leitura da URL; sem permissão global tabs, sem injeção de scripts. A alternativa manual funciona mesmo sem acesso à aba.

MVP 3: reconhecimento de fala condicionado à confirmação e permissão do navegador; parada e pausa abortam a instância, com proteção contra eventos atrasados, limite de sessão e reconexões. Não há captura direta de abas, extração de mídia YouTube, gravação persistente ou chave de IA. Transcrição é dado não confiável; renderização via textContent.
