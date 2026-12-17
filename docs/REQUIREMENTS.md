# Requisitos

## MVP 1
- RF01: abrir painel lateral por clique no ícone.
- RF02: identificar IDs válidos em URLs watch, live e youtu.be (não comprova transmissão ao vivo).
- RF03: salvar e apagar nome/@usuário localmente.
- RF04: simular mensagem e identificar menção exata, sem confundir prefixos.
- RNF01: funcionar sem build e sem chamadas externas.
- RNF02: renderizar dados externos como texto; limitar tamanho das entradas.
- RNF03: testes unitários para URL e menções; teste manual de instalação.

## MVP 2
- RF05: obter chat público ativo e acompanhar mensagens oficiais com chave própria; sem acesso restrito.
- RF06: destacar menções e possíveis perguntas, com filtro local.
- RNF04: respeitar token de paginação e intervalo da API, mínimo 15 s, máximo 120 consultas por sessão, sem retentativa automática.
- RNF05: cancelar consultas e espera, manter janela de 200 mensagens em memória, não persistir chave ou chat.

## MVP 3
- RF07: reconhecer fala da trilha de áudio da aba autorizada, sem microfone, idioma selecionado, iniciar, pausar, retomar, parar e limpar; alternativa de texto manual.
- RF11: exibir trechos finais e provisórios, exportar TXT/SRT com horários aproximados de sessão.
- RNF06: consentimento explícito, captura apenas da aba autorizada e permitida, sem vídeo ou microfone, sem gravação persistente, até 500 trechos, limite de uma hora para reconhecimento.

## Fases posteriores
- OAuth somente leitura para chats autorizados; preparar resposta contextualizada.
- RF08: sugerir perguntas e observações; permitir edição e descarte.
- RF09: publicar mensagens aprovadas pelo usuário com OAuth e controles contra spam.
- RF10: gerar resumo e verificar fatos sem inventar fontes.

## MVP 4
- RF12: conectar conta ChatGPT elegível por OAuth oficial no conector local, listar modelos, analisar contexto manualmente revisado, desconectar.
- RNF07: sem tokens no navegador, sem OpenRouter, sem cookies de sessão, sem publicação; contexto por vídeo limitado, consentimento por envio, intervalo mínimo de 30 segundos.

## 0.4.2
- RF13: análise contínua opt-in vinculada à live e fontes ativas, personalidade e intervalo configuráveis, modelo preferido, atualização de login.
- RF14: sugestões individuais editáveis/copiáveis, histórico temporário, deduplicação, prioridade de menções.
- RNF08: 12 consultas ou 1 hora, mínimo 30 s, sem sobreposição/retry após erro, consentimento não persistente, parada, sem publicação.

0.4.3: sugestões espontâneas após intervalo (padrão 30 min), sorteio de uma categoria habilitada, no máximo um texto baseado na transcrição ativa; menções novas separadas, verificação local de 5 s, sem repetir histórico inicial, mínimo 30 s entre chamadas e limite 12/1 h. Sem publicação automática. Validação real pendente.

## MVP 5
- RF15: conectar canal YouTube via OAuth, exibir identidade, confirmar texto/destino e publicar uma mensagem por ação explícita.
- RNF09: validar destino ativo, impedir repetição e concorrência, sem retry, sem publicação automática, tratamento de resultado incerto.
