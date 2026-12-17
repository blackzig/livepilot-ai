# Segurança

Reporte vulnerabilidades de forma privada pelo canal de segurança do GitHub, se disponível; não publique segredos em issues.

Modelo de ameaças: prompt injection no chat e nas transcrições, XSS, exposição de tokens, mensagens duplicadas, spam, troca de destino e uso de dados sem autorização.

Controles: permissões mínimas, textContent, nenhum script remoto, nenhuma chave embutida, validação de entrada/saída, sessão vinculada ao vídeo e chat, revisão humana antes de cada envio, limitação de frequência e interrupção imediata. Não tente contornar restrições ou retentar automaticamente envio de resultado incerto.

MVP 2 possui acesso de rede limitado ao host oficial da API YouTube. A chave própria é mantida somente em memória, enviada em cabeçalho e nunca registrada nos logs; mensagens de erro não exibem respostas brutas. Somente GET é implementado, com cancelamento, timeout, limite de consultas e sem retentativas automáticas. OAuth, captura e publicação ausentes. Restringir a chave à YouTube Data API v3, monitorar a cota e revogar se exposta. Auditoria e testes de integração ainda pendentes.

Versão 0.2.1: permissões de host adicionais restritas ao YouTube para leitura da URL; sem permissão global tabs, sem injeção de scripts. A alternativa manual funciona mesmo sem acesso à aba.

MVP 3.1: permissões tabCapture e activeTab, captura explícita da aba correspondente à URL informada; getUserMedia restrito à origem tab com stream ID, sem fallback de microfone. Reconhecimento recebe a trilha explicitamente. Pausa, parada e mudança de vídeo encerram captura. Sem gravação de mídia ou publicação. Usar apenas fonte permitida, sem contornar controles de acesso. Teste real pendente.

MVP 4: serviço restrito a 127.0.0.1:14557, pareamento aleatório por processo, validação de Host/origem, OAuth PKCE/state/nonce/JWKS, escopos e identidade, tokens apenas em memória, sem cookies ou endpoints privados. Contexto limitado e revisado, sem execução de instruções do chat, sem ferramentas ou publicação, intervalo mínimo 30 s. Não exponha porta nem código de pareamento. Revogação remota é tentada, não garantida. Teste de integração e auditoria pendentes.

0.4.1: Native Messaging opt-in por instalação única HKCU, allowed_origins limitado ao ID local, launcher fixo (sem comandos recebidos), servidor loopback e pareamento por sessão via canal nativo. Não inicia com Windows nem quando o painel não está aberto. Sem alteração de políticas administrativas. Fechamento do painel termina host; revogação remota não garantida. Validação Windows pendente.

0.4.2: análise contínua somente com consentimento por sessão e vídeo, sem retomada automática. Limites de frequência e quantidade; parada em falha, ausência de fontes ou mudança de vídeo/identidade. Configurações em lista permitida, instruções do modelo separadas do contexto, JSON de saída validado, texto renderizado sem HTML. Nenhum envio ao YouTube; revisão humana e cópia manual. Teste prolongado pendente.

0.4.3: sugestões espontâneas após intervalo (padrão 30 min), sorteio de uma categoria habilitada, no máximo um texto baseado na transcrição ativa; menções novas separadas, verificação local de 5 s, sem repetir histórico inicial, mínimo 30 s entre chamadas e limite 12/1 h. Sem publicação automática. Validação real pendente.

0.5.0: identidade Chrome com OAuth youtube.force-ssl, token em memória/cache do Chrome, sem acesso pelo modelo. Destino e canal revalidados, confirmação individual e texto limitado a 200 caracteres; Web Locks e storage.session reservam tentativas antes do POST, sem retry, mínimo 30 s. Não contorna restrições. Client ID local; não versionar configuração. Revogação da autorização pela conta Google. Teste real pendente.
