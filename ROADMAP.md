# Roadmap

| Fase | Escopo | Critério de aceite |
| --- | --- | --- |
| MVP 1 | Painel lateral, URL e configuração de menções | Instalação Chrome e testes unitários; simulação local |
| MVP 2 | Chat público oficial com chave; OAuth leitura em etapa posterior | Identificar chat ativo, respeitar intervalos, deduplicar e parar |
| MVP 3 | Transcrição | Fonte autorizada, iniciar/parar, texto incremental |
| MVP 4 | IA | Sign in with ChatGPT opt-in, contexto limitado, sugestões editáveis |
| MVP 5 | Publicação | OAuth adequado, revisão individual, confirmação e tratamento de falhas |
| MVP 6 | Verificação de fatos | Fontes verificáveis, incerteza e datas |
| MVP 7 | Assistência reativa | Priorização de menções, limites e fila para aprovação |
| MVP 8 | Memória e relatórios | Histórico opcional, exportação e exclusão |
| MVP 9 | Idiomas e compatibilidade | Tradução, Chrome e Edge testados |
| MVP 10 | Distribuição | Revisão de segurança, privacidade e políticas das lojas |

MVP 1 e primeira leitura real do chat (MVP 2) validados pelo usuário em Chrome 0.2.1; consultas seguintes, parada, menções reais e OAuth pendentes. MVP 3: primeira transcrição de aba validada pelo usuário em 0.3.2; demais testes pendentes. MVP 4: login, catálogo e primeira análise manual validados pelo usuário em 0.4.1. 0.4.2: análise contínua opt-in, preferências e sugestões individuais implementadas; validação real pendente. Publicação permanece planejada.

0.4.3: sugestões espontâneas após intervalo (padrão 30 min), sorteio de uma categoria habilitada, no máximo um texto baseado na transcrição ativa; menções novas separadas, verificação local de 5 s, sem repetir histórico inicial, mínimo 30 s entre chamadas e limite 12/1 h. Sem publicação automática. Validação real pendente.

0.5.0: publicação individual via OAuth YouTube e confirmação de texto/canal/live implementadas. Validação real e configuração OAuth local pendentes. Nenhum envio automático.
